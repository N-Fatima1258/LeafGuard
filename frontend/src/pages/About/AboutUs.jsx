import React, { useEffect } from 'react';
import AboutHero from './AboutComponents/AboutHero';
import OurStory from './AboutComponents/OurStory';
import MissionVision from './AboutComponents/MissionVision';
import Team from './AboutComponents/Team';

const AboutUs = () => {
  // Always start at the top when navigating to this page
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flex flex-col overflow-hidden">
      <AboutHero />
      <MissionVision/>
      <OurStory/>
      <Team/>
    </div>
  );
};

export default AboutUs;