/**
 * PetTravelTips Component
 * Essential tips for traveling with pets
 */
const travelTips = [
  {
    id: 'chip',
    category: 'Before You Book',
    icon: '💉',
    title: 'Verify Microchip',
    content: 'Ensure your pet has an ISO-compliant microchip. The number must match all documentation.',
  },
  {
    id: 'vaccine',
    category: 'Before You Book',
    icon: '🩺',
    title: 'Vaccination Timing',
    content: 'Rabies vaccine must be administered at least 30 days before travel. Check booster requirements.',
  },
  {
    id: 'crate',
    category: 'Preparation',
    icon: '📦',
    title: 'Crate Training',
    content: 'Introduce the crate 2-3 weeks before travel. Make it a positive space with treats and toys.',
  },
  {
    id: 'vet',
    category: 'Preparation',
    icon: '🏥',
    title: 'Vet Health Check',
    content: 'Schedule a vet visit 10 days before departure for health certificate and final check.',
  },
  {
    id: 'food',
    category: 'Travel Day',
    icon: '🍖',
    title: 'Feeding Schedule',
    content: 'Feed 4-6 hours before departure, not right before. Provide water until 2 hours before flight.',
  },
  {
    id: 'exercise',
    category: 'Travel Day',
    icon: '🚶',
    title: 'Exercise Before',
    content: 'Give your pet plenty of exercise before heading to the airport to help them rest during travel.',
  },
  {
    id: 'sedation',
    category: 'Important',
    icon: '⚠️',
    title: 'No Sedation',
    content: 'Most airlines prohibit sedation. It can affect breathing and is dangerous at altitude.',
  },
  {
    id: 'temp',
    category: 'Important',
    icon: '🌡️',
    title: 'Temperature Check',
    content: 'Airlines may ban pet transport in extreme temperatures. Summer and winter have restrictions.',
  },
];

const categories = ['Before You Book', 'Preparation', 'Travel Day', 'Important'];

export function PetTravelTips() {
  return (
    <div className="pet-travel-tips-card">
      <div className="card-header">
        <h2>Travel Tips</h2>
        <span className="card-count">{travelTips.length} tips</span>
      </div>

      <div className="tips-container">
        {categories.map((category) => {
          const categoryTips = travelTips.filter((tip) => tip.category === category);
          if (categoryTips.length === 0) return null;

          return (
            <div key={category} className="tip-category">
              <span className="category-label">{category}</span>

              <div className="tip-items">
                {categoryTips.map((tip) => (
                  <div key={tip.id} className="tip-item">
                    <span className="tip-icon">{tip.icon}</span>
                    <div className="tip-content">
                      <h4 className="tip-title">{tip.title}</h4>
                      <p className="tip-description">{tip.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="tips-footer">
        <div className="footer-tip">
          <span className="footer-icon">💡</span>
          <span>
            Pro tip: Print all documents and keep digital copies on your phone
          </span>
        </div>
      </div>
    </div>
  );
}
