/**
 * ResourcesTab Component
 * Grid of official resources and links
 */
const resources = [
  {
    id: 'aircanada',
    name: 'Air Canada',
    icon: '🍁',
    description: 'Official pet travel policy',
    url: 'https://www.aircanada.com/ca/en/aco/home/plan/special-assistance/pets.html',
  },
  {
    id: 'cfia',
    name: 'CFIA',
    icon: '🍁',
    description: 'Canadian pet export certification',
    url: 'https://inspection.canada.ca/animal-health/imports/eng/1300127512994/1300133839722',
  },
  {
    id: 'usda',
    name: 'USDA APHIS',
    icon: '🇺🇸',
    description: 'US pet import/export regulations',
    url: 'https://www.aphis.usda.gov/aphis/ourfocus/animalhealth/animal-import-and-export',
  },
  {
    id: 'customs',
    name: 'China Customs',
    icon: '🇨🇳',
    description: 'China pet entry requirements',
    url: 'http://www.customs.gov.cn/',
  },
];

export function ResourcesTab() {
  return (
    <div className="resources-container">
      <h2>Resources</h2>
      <div className="resources-grid">
        {resources.map((resource) => (
          <a
            key={resource.id}
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="resource-card"
          >
            <span className="resource-icon">{resource.icon}</span>
            <h3>{resource.name}</h3>
            <p>{resource.description}</p>
            <span className="resource-link">Visit →</span>
          </a>
        ))}
      </div>
    </div>
  );
}
