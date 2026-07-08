from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
import torch
import torch.nn as nn
from torchvision import transforms, models
from PIL import Image 
import json
import io
import os
import base64
import numpy as np
import cv2
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
# ── Load class names ──────────────────────────────────────────────────────────
try:
    with open('classes.json', 'r') as f:
        class_names = json.load(f)
except FileNotFoundError:
    class_names = ["Class_" + str(i) for i in range(100)]
NUM_CLASSES = len(class_names)
device = torch.device("cpu")
# ── Disease metadata — loaded from disease_info.json ─────────────────────────
try:
    with open("disease_info.json", "r") as f:
        DISEASE_INFO = json.load(f)
    print(f"  disease_info.json: {len(DISEASE_INFO)} diseases loaded")
except FileNotFoundError:
    print("  WARNING: disease_info.json not found — labels will fall back to raw class names")
    DISEASE_INFO = {}
# Healthy classes derived automatically: any entry with severity == "None"
HEALTHY_CLASSES = {k for k, v in DISEASE_INFO.items() if v.get("severity") == "None"}
# ── Model Builders ────────────────────────────────────────────────────────────
def build_resnet(num_classes):
    model = models.resnet50()
    n = model.fc.in_features
    model.fc = nn.Sequential(
        nn.Linear(n, 1024),
        nn.BatchNorm1d(1024),
        nn.ReLU(),
        nn.Dropout(0.4),
        nn.Linear(1024, 512),
        nn.BatchNorm1d(512),
        nn.ReLU(),
        nn.Dropout(0.3),
        nn.Linear(512, num_classes)
    )
    return model
def build_vgg_custom(num_classes, version="vgg16"):
    model = models.vgg16() if version == "vgg16" else models.vgg19()
    model.avgpool = nn.AdaptiveAvgPool2d((7, 7))
    model.classifier = nn.Sequential(
        nn.Flatten(),
        nn.Linear(512 * 7 * 7, 2048),
        nn.BatchNorm1d(2048),
        nn.ReLU(True),
        nn.Dropout(0.5),
        nn.Linear(2048, 512),
        nn.BatchNorm1d(512),
        nn.ReLU(True),
        nn.Dropout(0.3),
        nn.Linear(512, num_classes)
    )
    return model
def build_cnn(num_classes):
    class SEBlock(nn.Module):
        def __init__(self, channels, reduction=16):
            super().__init__()
            self.fc = nn.Sequential(
                nn.AdaptiveAvgPool2d(1),
                nn.Flatten(),
                nn.Linear(channels, channels // reduction, bias=False),
                nn.ReLU(inplace=True),
                nn.Linear(channels // reduction, channels, bias=False),
                nn.Sigmoid()
            )
        def forward(self, x):
            return x * self.fc(x).unsqueeze(-1).unsqueeze(-1)
    class ConvBlock(nn.Module):
        def __init__(self, in_ch, out_ch, use_se=False):
            super().__init__()
            self.conv1 = nn.Conv2d(in_ch, out_ch, 3, padding=1, bias=False)
            self.bn1 = nn.BatchNorm2d(out_ch)
            self.conv2 = nn.Conv2d(out_ch, out_ch, 3, padding=1, bias=False)
            self.bn2 = nn.BatchNorm2d(out_ch)
            self.pool = nn.MaxPool2d(2, 2)
            self.se = SEBlock(out_ch) if use_se else nn.Identity()
        def forward(self, x):
            import torch.nn.functional as F
            x = F.relu(self.bn1(self.conv1(x)), inplace=True)
            x = F.relu(self.bn2(self.conv2(x)), inplace=True)
            x = self.se(x)
            return self.pool(x)
    class ResidualBlock(nn.Module):
        def __init__(self, channels, use_se=False):
            super().__init__()
            self.block = nn.Sequential(
                nn.Conv2d(channels, channels, 3, padding=1, bias=False),
                nn.BatchNorm2d(channels),
                nn.ReLU(inplace=True),
                nn.Conv2d(channels, channels, 3, padding=1, bias=False),
                nn.BatchNorm2d(channels),
            )
            self.se = SEBlock(channels) if use_se else nn.Identity()
            self.act_out = nn.ReLU(inplace=True)
        def forward(self, x):
            out = self.se(self.block(x))
            return self.act_out(out + x)
    class LeafGuardCNN(nn.Module):
        def __init__(self, num_classes, dropout=0.5):
            super().__init__()
            self.block1 = ConvBlock(3, 32)
            self.block2 = ConvBlock(32, 64)
            self.res2 = ResidualBlock(64)
            self.block3 = ConvBlock(64, 128)
            self.res3 = ResidualBlock(128)
            self.block4 = ConvBlock(128, 256, use_se=True)
            self.block5 = ConvBlock(256, 512, use_se=True)
            self.gap = nn.AdaptiveAvgPool2d(1)
            self.classifier = nn.Sequential(
                nn.Flatten(),
                nn.Linear(512, 256),
                nn.BatchNorm1d(256),
                nn.ReLU(inplace=True),
                nn.Dropout(dropout),
                nn.Linear(256, 128),
                nn.ReLU(inplace=True),
                nn.Dropout(dropout * 0.5),
                nn.Linear(128, num_classes)
            )
        def forward(self, x):
            x = self.block1(x)
            x = self.res2(self.block2(x))
            x = self.res3(self.block3(x))
            x = self.block4(x)
            x = self.block5(x)
            x = self.gap(x)
            return self.classifier(x)
    return LeafGuardCNN(num_classes)
# ── Load models ───────────────────────────────────────────────────────────────
MODEL_REGISTRY = {
    "Basic":   ("models/cnn_model.pth",    build_cnn),
    "Medium":  ("models/vgg16_model.pth",  lambda n: build_vgg_custom(n, "vgg16")),
    "Advance": ("models/vgg19_model.pth",  lambda n: build_vgg_custom(n, "vgg19")),
    "Expert":  ("models/resnet_model.pth", build_resnet),
}

MODEL_ARCH_LABEL = {
    "Basic": "CNN", "Medium": "VGG16", "Advance": "VGG19", "Expert": "ResNet",
}
loaded_models = {}
print("Loading models...")
for name, (path, builder) in MODEL_REGISTRY.items():
    arch = MODEL_ARCH_LABEL.get(name, "")
    if os.path.exists(path):
        try:
            m = builder(NUM_CLASSES)
            m.load_state_dict(torch.load(path, map_location=device), strict=False)
            m.eval()
            loaded_models[name] = m
            print(f"  {name} ({arch}): OK")
        except Exception as e:
            print(f"  {name} ({arch}): FAILED — {e}")
    else:
        print(f"  {path} not found")
# ── Preprocessing ─────────────────────────────────────────────────────────────
preprocess = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])
# ── Grad-CAM ──────────────────────────────────────────────────────────────────
class GradCAM:
    """Simple Grad-CAM implementation that works on the last conv layer."""
    def __init__(self, model, model_type):
        self.model = model
        self.model_type = model_type
        self.gradients = None
        self.activations = None
        self._register_hooks()
    def _get_target_layer(self):
        if self.model_type == "ResNet":
            return self.model.layer4[-1]
        elif self.model_type in ("VGG16", "VGG19"):
            # Last conv block before avgpool
            features = self.model.features
            for i in range(len(features) - 1, -1, -1):
                if isinstance(features[i], nn.Conv2d):
                    return features[i]
        elif self.model_type == "CNN":
            return self.model.block5.conv2
        return None
    def _register_hooks(self):
        target = self._get_target_layer()
        if target is None:
            return
        target.register_forward_hook(self._save_activation)
        target.register_backward_hook(self._save_gradient)
    def _save_activation(self, module, input, output):
        self.activations = output.detach()
    def _save_gradient(self, module, grad_input, grad_output):
        self.gradients = grad_output[0].detach()
    def generate(self, input_tensor, class_idx):
        try:
            self.model.zero_grad()
            output = self.model(input_tensor)
            output[0, class_idx].backward()
            if self.gradients is None or self.activations is None:
                return None
            weights = self.gradients.mean(dim=(2, 3), keepdim=True)
            cam = (weights * self.activations).sum(dim=1, keepdim=True)
            cam = torch.relu(cam)
            cam = cam.squeeze().numpy()
            # Normalise
            if cam.max() > 0:
                cam = (cam - cam.min()) / (cam.max() - cam.min() + 1e-8)
            else:
                return None
            # Resize to 224×224
            cam = cv2.resize(cam, (224, 224))
            heatmap = cv2.applyColorMap(np.uint8(255 * cam), cv2.COLORMAP_JET)
            return heatmap
        except Exception:
            return None
def pil_to_base64(img: Image.Image, fmt="JPEG") -> str:
    buf = io.BytesIO()
    img.save(buf, format=fmt)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
def overlay_gradcam(original_pil: Image.Image, heatmap_bgr: np.ndarray, alpha=0.45) -> str:
    """Blend Grad-CAM heatmap onto original image, return base64 JPEG."""
    orig_np = np.array(original_pil.resize((224, 224)))
    heatmap_rgb = cv2.cvtColor(heatmap_bgr, cv2.COLOR_BGR2RGB)
    blended = (alpha * heatmap_rgb + (1 - alpha) * orig_np).astype(np.uint8)
    result = Image.fromarray(blended)
    return pil_to_base64(result)
# ── Predict Route ─────────────────────────────────────────────────────────────
@app.post("/predict")
async def predict(file: UploadFile = File(...), model_name: str = Form("ResNet")):
    if model_name not in loaded_models:
        return {"status": "error", "message": f"Model '{model_name}' not available. Loaded: {list(loaded_models.keys())}"}
    try:
        img_bytes = await file.read()
        original_pil = Image.open(io.BytesIO(img_bytes)).convert('RGB')
        img_t = preprocess(original_pil).unsqueeze(0).to(device)//cpu
        img_t.requires_grad_(True)
        model = loaded_models[model_name]
        # ── Forward pass (with grad for Grad-CAM) ──
        model.eval()
        outputs = model(img_t)
        probs = torch.nn.functional.softmax(outputs, dim=1)
        # Top-5 predictions
        top5_conf, top5_idx = torch.topk(probs, min(5, NUM_CLASSES), dim=1)
        top_predictions = [
            {
                "raw_class": class_names[top5_idx[0][i].item()],
                "confidence": round(float(top5_conf[0][i].item()) * 100, 1)
            }
            for i in range(top5_idx.shape[1])
        ]
        pred_idx = top5_idx[0][0].item()
        confidence = round(float(top5_conf[0][0].item()) * 100, 2)
        prediction = class_names[pred_idx]
        is_healthy = prediction in HEALTHY_CLASSES
        disease_info = DISEASE_INFO.get(prediction, {
            "display": prediction.replace("_", " "),
            "severity": "N/A",
        })
        # ── Grad-CAM ──
        gradcam_b64 = None
        try:
            gc = GradCAM(model, MODEL_ARCH_LABEL.get(model_name, model_name))
            # Re-run forward with grad tracking
            model.zero_grad()
            img_grad = preprocess(original_pil).unsqueeze(0).to(device)
            img_grad.requires_grad_(True)
            out2 = model(img_grad)
            out2[0, pred_idx].backward()
            heatmap = gc.generate(img_t.detach(), pred_idx)
            if heatmap is not None:
                gradcam_b64 = overlay_gradcam(original_pil, heatmap)
        except Exception as e:
            print(f"Grad-CAM failed: {e}")
            gradcam_b64 = None
        # ── Original image as base64 ──
        original_b64 = pil_to_base64(original_pil.resize((224, 224)))
        return {
            "status": "success",
            "model_used": model_name,
            "prediction": prediction,
            "confidence": confidence,
            "is_healthy": is_healthy,
            "disease_info": disease_info,
            "top_predictions": top_predictions,
            "original_image": original_b64,
            "gradcam_image": gradcam_b64,
        }
    except Exception as e:
        import traceback
        return {"status": "error", "message": str(e), "trace": traceback.format_exc()}
@app.get("/health")
async def health():
    return {"status": "ok", "available_models": list(loaded_models.keys()), "num_classes": NUM_CLASSES}
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)