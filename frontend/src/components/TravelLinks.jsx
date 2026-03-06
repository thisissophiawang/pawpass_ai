/**
 * TravelLinks Component
 * Useful travel links for pet transportation
 */
const travelLinks = [
  {
    id: 'aircanada',
    name: 'Air Canada',
    description: 'Pet travel policy and requirements',
    url: 'https://www.aircanada.com/ca/en/aco/home/plan/special-assistance/pets.html',
    icon: '🍁',
    category: 'Airlines',
  },
  {
    id: 'westjet',
    name: 'WestJet',
    description: 'Pet transport guidelines',
    url: 'https://www.westjet.com/en-ca/travel-info/special-travel-needs/travelling-with-pets',
    icon: '✈️',
    category: 'Airlines',
  },
  {
    id: 'united',
    name: 'United Airlines',
    description: 'PetSafe program and cargo services',
    url: 'https://www.united.com/en/us/fly/travel/travel-prep/pet-travel.html',
    icon: '🌐',
    category: 'Airlines',
  },
  {
    id: 'cfia',
    name: 'CFIA Pet Export',
    description: 'Canadian pet export certification',
    url: 'https://inspection.canada.ca/animal-health/imports/eng/1300127512994/1300133839722',
    icon: '📋',
    category: 'Official',
  },
  {
    id: 'usda',
    name: 'USDA APHIS',
    description: 'US pet import/export regulations',
    url: 'https://www.aphis.usda.gov/aphis/ourfocus/animalhealth/animal-import-and-export',
    icon: '🇺🇸',
    category: 'Official',
  },
  {
    id: 'iata',
    name: 'IATA Live Animals',
    description: 'International air transport regulations',
    url: 'https://www.iata.org/en/programs/cargo/live-animals/',
    icon: '📦',
    category: 'Official',
  },
  {
    id: 'customs',
    name: 'China Customs',
    description: 'China pet entry requirements',
    url: 'http://www.customs.gov.cn/',
    icon: '🇨🇳',
    category: 'Destination',
  },
  {
    id: 'crates',
    name: 'Pet Crate Guide',
    description: 'IATA-compliant carrier requirements',
    url: 'https://www.iata.org/en/programs/cargo/live-animals/pet-containers/',
    icon: '📏',
    category: 'Resources',
  },
];

const categories = ['Airlines', 'Official', 'Destination', 'Resources'];

export function TravelLinks() {
  return (
    <div className="travel-links-card">
      <div className="card-header">
        <h2>Travel Resources</h2>
        <span className="card-count">{travelLinks.length} links</span>
      </div>

      <div className="links-categories">
        {categories.map((category) => {
          const categoryLinks = travelLinks.filter((link) => link.category === category);
          if (categoryLinks.length === 0) return null;

          return (
            <div key={category} className="link-category">
              <div className="category-header">
                <span className="category-badge">{category}</span>
              </div>

              <div className="link-items">
                {categoryLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-item"
                  >
                    <span className="link-icon">{link.icon}</span>
                    <div className="link-content">
                      <span className="link-name">{link.name}</span>
                      <span className="link-description">{link.description}</span>
                    </div>
                    <svg
                      className="link-arrow"
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="currentColor"
                    >
                      <path d="M10 12l4-4-4-4M2 8h12" />
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="links-footer">
        <span className="footer-text">
          💡 Tip: Always verify information with official sources
        </span>
      </div>
    </div>
  );
}
