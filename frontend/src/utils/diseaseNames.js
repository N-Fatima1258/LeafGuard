// src/utils/diseaseNames.js
// Fixed Urdu names for the model's disease classes (keys = raw class names
// from classes.json / disease_info.json). Because the set of classes is fixed
// and known, a static map is more accurate and reliable than calling a
// translation API on every scan.

const URDU_NAMES = {
  'Pepper__bell___Bacterial_spot':                'شملہ مرچ — بیکٹیریل دھبہ',
  'Pepper__bell___healthy':                       'شملہ مرچ — صحت مند',
  'Potato___Early_blight':                        'آلو — ابتدائی جھلساؤ',
  'Potato___Late_blight':                         'آلو — پچھیتا جھلساؤ',
  'Potato___healthy':                             'آلو — صحت مند',
  'Tomato_Bacterial_spot':                        'ٹماٹر — بیکٹیریل دھبہ',
  'Tomato_Early_blight':                          'ٹماٹر — ابتدائی جھلساؤ',
  'Tomato_Late_blight':                           'ٹماٹر — پچھیتا جھلساؤ',
  'Tomato_Leaf_Mold':                             'ٹماٹر — پتوں کی پھپھوندی',
  'Tomato_Septoria_leaf_spot':                    'ٹماٹر — سیپٹوریا پتہ دھبہ',
  'Tomato_Spider_mites_Two_spotted_spider_mite':  'ٹماٹر — مکڑی جوں',
  'Tomato__Target_Spot':                          'ٹماٹر — ٹارگٹ دھبہ',
  'Tomato__Tomato_YellowLeaf__Curl_Virus':        'ٹماٹر — زرد پتہ مروڑ وائرس',
  'Tomato__Tomato_mosaic_virus':                  'ٹماٹر — موزیک وائرس',
  'Tomato_healthy':                               'ٹماٹر — صحت مند',
  'not_a_leaf':                                   'یہ پتہ نہیں ہے',
};

/**
 * Returns the display name for a disease in the chosen language.
 * @param {string} rawClass        model class key, e.g. "Tomato_Late_blight"
 * @param {boolean} isUrdu         true when the app language is Urdu
 * @param {string} englishFallback the English text to show otherwise
 *                                 (or when no Urdu mapping exists)
 */
export const diseaseName = (rawClass, isUrdu, englishFallback) => {
  if (isUrdu && rawClass && URDU_NAMES[rawClass]) return URDU_NAMES[rawClass];
  return englishFallback || '';
};

export default URDU_NAMES;