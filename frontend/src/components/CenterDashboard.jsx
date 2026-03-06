/**
 * CenterDashboard Component
 * Contains pet profile, flight search, flight info, travel links, and tips
 */
import { PetProfileCard } from './PetProfileCard';
import { FlightSearchCard } from './FlightSearchCard';
import { FlightInformation } from './FlightInformation';
import { TravelLinks } from './TravelLinks';
import { PetTravelTips } from './PetTravelTips';

export function CenterDashboard() {
  return (
    <div className="center-dashboard">
      <FlightSearchCard />
      <PetProfileCard />
      <FlightInformation />
      <TravelLinks />
      <PetTravelTips />
    </div>
  );
}
