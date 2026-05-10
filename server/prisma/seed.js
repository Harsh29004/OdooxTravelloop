const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const cities = [
  { name: 'Paris', country: 'France', region: 'Europe', costIndex: 150.00, popularityScore: 98, description: 'The City of Light — romance, art, cuisine, and iconic landmarks.' },
  { name: 'Tokyo', country: 'Japan', region: 'Asia', costIndex: 120.00, popularityScore: 97, description: 'A dazzling blend of ancient temples, futuristic tech, and world-class cuisine.' },
  { name: 'New York', country: 'USA', region: 'North America', costIndex: 200.00, popularityScore: 96, description: 'The city that never sleeps — skyscrapers, culture, and endless energy.' },
  { name: 'Rome', country: 'Italy', region: 'Europe', costIndex: 130.00, popularityScore: 95, description: 'Eternal city with millennia of history, gelato, and magnificent art.' },
  { name: 'Bangkok', country: 'Thailand', region: 'Asia', costIndex: 60.00, popularityScore: 93, description: 'Vibrant street food, ornate temples, and buzzing nightlife.' },
  { name: 'Barcelona', country: 'Spain', region: 'Europe', costIndex: 110.00, popularityScore: 92, description: "Gaudí's masterpieces, beaches, and world-renowned food scene." },
  { name: 'Dubai', country: 'UAE', region: 'Middle East', costIndex: 180.00, popularityScore: 91, description: 'Ultramodern skyline, luxury malls, and desert adventures.' },
  { name: 'London', country: 'UK', region: 'Europe', costIndex: 175.00, popularityScore: 94, description: 'Royal history meets cutting-edge culture in the British capital.' },
  { name: 'Singapore', country: 'Singapore', region: 'Asia', costIndex: 160.00, popularityScore: 90, description: 'Spotless, efficient, and dazzlingly multicultural city-state.' },
  { name: 'Amsterdam', country: 'Netherlands', region: 'Europe', costIndex: 145.00, popularityScore: 89, description: 'Canals, world-class museums, and a freewheeling spirit.' },
  { name: 'Bali', country: 'Indonesia', region: 'Asia', costIndex: 55.00, popularityScore: 92, description: 'Spiritual retreats, rice terraces, surf, and vibrant arts culture.' },
  { name: 'Istanbul', country: 'Turkey', region: 'Europe/Asia', costIndex: 80.00, popularityScore: 88, description: 'Straddling two continents with Ottoman grandeur and bazaars.' },
  { name: 'Sydney', country: 'Australia', region: 'Oceania', costIndex: 170.00, popularityScore: 87, description: 'Iconic Opera House, Harbour Bridge, beaches, and laid-back vibe.' },
  { name: 'Prague', country: 'Czech Republic', region: 'Europe', costIndex: 90.00, popularityScore: 86, description: 'Fairy-tale architecture, rich history, and vibrant nightlife.' },
  { name: 'Santorini', country: 'Greece', region: 'Europe', costIndex: 140.00, popularityScore: 91, description: 'Iconic blue domes, stunning sunsets, and Aegean beauty.' },
  { name: 'Cape Town', country: 'South Africa', region: 'Africa', costIndex: 70.00, popularityScore: 85, description: 'Table Mountain, pristine beaches, vineyards, and vibrant culture.' },
  { name: 'Kyoto', country: 'Japan', region: 'Asia', costIndex: 100.00, popularityScore: 90, description: 'Traditional geisha culture, bamboo forests, and serene temples.' },
  { name: 'Marrakech', country: 'Morocco', region: 'Africa', costIndex: 65.00, popularityScore: 84, description: 'Medinas, souks, riads, and the vibrant colors of North Africa.' },
  { name: 'Rio de Janeiro', country: 'Brazil', region: 'South America', costIndex: 85.00, popularityScore: 86, description: 'Carnival, Christ the Redeemer, samba, and stunning beaches.' },
  { name: 'Vienna', country: 'Austria', region: 'Europe', costIndex: 135.00, popularityScore: 83, description: 'Imperial palaces, classical music, and world-class coffee houses.' },
  { name: 'Maldives', country: 'Maldives', region: 'Asia', costIndex: 300.00, popularityScore: 89, description: 'Crystal waters, overwater bungalows, and pristine coral reefs.' },
  { name: 'New Delhi', country: 'India', region: 'Asia', costIndex: 40.00, popularityScore: 80, description: 'Mughal monuments, bustling markets, and incredible street food.' },
  { name: 'Lisbon', country: 'Portugal', region: 'Europe', costIndex: 95.00, popularityScore: 82, description: 'Fado music, colorful trams, historic neighborhoods, and seafood.' },
  { name: 'Mexico City', country: 'Mexico', region: 'North America', costIndex: 65.00, popularityScore: 79, description: 'Ancient Aztec history, world-class museums, and vibrant art.' },
  { name: 'Seoul', country: 'South Korea', region: 'Asia', costIndex: 110.00, popularityScore: 88, description: 'K-pop culture, street food, ancient palaces, and cutting-edge tech.' },
  { name: 'Petra', country: 'Jordan', region: 'Middle East', costIndex: 75.00, popularityScore: 77, description: 'The Rose City carved from rock, one of the world\'s great wonders.' },
  { name: 'Havana', country: 'Cuba', region: 'Caribbean', costIndex: 50.00, popularityScore: 75, description: 'Vintage cars, colorful colonial buildings, salsa, and rum.' },
  { name: 'Reykjavik', country: 'Iceland', region: 'Europe', costIndex: 190.00, popularityScore: 78, description: 'Northern lights, geysers, and otherworldly volcanic landscapes.' },
  { name: 'Queenstown', country: 'New Zealand', region: 'Oceania', costIndex: 155.00, popularityScore: 76, description: 'Adventure capital of the world — bungee, skiing, and fjords.' },
  { name: 'Cartagena', country: 'Colombia', region: 'South America', costIndex: 55.00, popularityScore: 74, description: 'Walled city with colorful colonial architecture and Caribbean beaches.' },
];

const activityTemplates = {
  sightseeing: [
    { name: 'City Walking Tour', description: 'Guided tour through the most iconic streets and landmarks.', estimatedCost: 25.00, durationHours: 3.0 },
    { name: 'Museum Visit', description: 'Explore world-class art, history, and culture collections.', estimatedCost: 20.00, durationHours: 2.5 },
    { name: 'Panoramic Viewpoint', description: 'Stunning city views from the highest accessible vantage point.', estimatedCost: 15.00, durationHours: 1.5 },
  ],
  food: [
    { name: 'Street Food Tour', description: 'Sample authentic local street food with a knowledgeable guide.', estimatedCost: 45.00, durationHours: 2.5 },
    { name: 'Cooking Class', description: 'Learn to prepare traditional local dishes from a chef.', estimatedCost: 85.00, durationHours: 3.0 },
    { name: 'Fine Dining Experience', description: 'An evening at one of the city\'s top-rated restaurants.', estimatedCost: 120.00, durationHours: 2.0 },
  ],
  adventure: [
    { name: 'Hiking Excursion', description: 'Guided hike through stunning natural landscapes nearby.', estimatedCost: 55.00, durationHours: 5.0 },
    { name: 'Water Sports', description: 'Surfing, kayaking, or snorkeling in local waters.', estimatedCost: 70.00, durationHours: 3.0 },
  ],
  culture: [
    { name: 'Historical Site Tour', description: 'Visit UNESCO-listed or nationally significant cultural sites.', estimatedCost: 30.00, durationHours: 2.0 },
    { name: 'Traditional Show', description: 'Evening performance of traditional music, dance, or theater.', estimatedCost: 60.00, durationHours: 2.0 },
  ],
  shopping: [
    { name: 'Local Market Tour', description: 'Browse artisan crafts, fresh produce, and unique souvenirs.', estimatedCost: 10.00, durationHours: 2.0 },
    { name: 'Boutique Shopping District', description: 'Explore curated shops in the city\'s most fashionable quarter.', estimatedCost: 30.00, durationHours: 3.0 },
  ],
};

async function main() {
  console.log('🌱 Starting database seed...');

  // Create demo users
  const password1 = await bcrypt.hash('password123', 12);
  const password2 = await bcrypt.hash('demo1234', 12);

  const user1 = await prisma.user.upsert({
    where: { email: 'demo@traveloop.com' },
    update: {},
    create: {
      name: 'Alex Traveler',
      email: 'demo@traveloop.com',
      passwordHash: password1,
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@traveloop.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@traveloop.com',
      passwordHash: password2,
      isAdmin: true,
    },
  });

  console.log(`✅ Created users: ${user1.email}, ${admin.email}`);

  // Create cities (skip if already exist)
  const existingCityCount = await prisma.city.count();
  let createdCities = [];

  if (existingCityCount === 0) {
    for (const city of cities) {
      const created = await prisma.city.create({ data: city });
      createdCities.push(created);
    }
    console.log(`✅ Created ${createdCities.length} cities`);
  } else {
    createdCities = await prisma.city.findMany({ orderBy: { id: 'asc' } });
    console.log(`ℹ️  Cities already exist (${createdCities.length}), skipping`);
  }

  // Create activities (skip if already exist)
  const existingActivityCount = await prisma.activity.count();
  let activityCount = 0;

  if (existingActivityCount === 0) {
    for (const city of createdCities) {
      for (const [type, templates] of Object.entries(activityTemplates)) {
        for (const template of templates) {
          const costMultiplier = (parseFloat(city.costIndex) || 100) / 100;
          const adjustedCost = Math.round(template.estimatedCost * costMultiplier * 100) / 100;
          await prisma.activity.create({
            data: {
              cityId: city.id,
              name: `${city.name} ${template.name}`,
              type,
              description: template.description,
              estimatedCost: adjustedCost,
              durationHours: template.durationHours,
            },
          });
          activityCount++;
        }
      }
    }
    console.log(`✅ Created ${activityCount} activities`);
  } else {
    console.log(`ℹ️  Activities already exist, skipping`);
  }

  // Create a sample trip for demo user (skip if already exists)
  const existingTrips = await prisma.trip.count({ where: { userId: user1.id } });

  if (existingTrips === 0) {
    const paris = createdCities.find(c => c.name === 'Paris');
    const rome = createdCities.find(c => c.name === 'Rome');
    const barcelona = createdCities.find(c => c.name === 'Barcelona');

    const sampleTrip = await prisma.trip.create({
      data: {
        userId: user1.id,
        name: 'European Adventure 2025',
        description: 'A dream trip through the best of Europe — history, culture, and cuisine.',
        startDate: new Date('2025-07-01'),
        endDate: new Date('2025-07-21'),
        totalBudget: 4500.00,
        isPublic: true,
        shareToken: 'demo-europe-2025',
      },
    });

    const parisStop = await prisma.tripStop.create({
      data: {
        tripId: sampleTrip.id,
        cityId: paris.id,
        arrivalDate: new Date('2025-07-01'),
        departureDate: new Date('2025-07-07'),
        orderIndex: 0,
        notes: 'Book Eiffel Tower tickets in advance!',
      },
    });

    await prisma.tripStop.create({
      data: {
        tripId: sampleTrip.id,
        cityId: rome.id,
        arrivalDate: new Date('2025-07-07'),
        departureDate: new Date('2025-07-14'),
        orderIndex: 1,
      },
    });

    await prisma.tripStop.create({
      data: {
        tripId: sampleTrip.id,
        cityId: barcelona.id,
        arrivalDate: new Date('2025-07-14'),
        departureDate: new Date('2025-07-21'),
        orderIndex: 2,
      },
    });

    const parisActivities = await prisma.activity.findMany({
      where: { cityId: paris.id },
      take: 3,
    });

    for (let i = 0; i < parisActivities.length; i++) {
      await prisma.stopActivity.create({
        data: {
          stopId: parisStop.id,
          activityId: parisActivities[i].id,
          scheduledDate: new Date(`2025-07-0${i + 2}`),
          scheduledTime: '10:00',
        },
      });
    }

    await prisma.tripExpense.createMany({
      data: [
        { tripId: sampleTrip.id, category: 'transport', label: 'Paris → Rome flight', amount: 180.00, date: new Date('2025-07-07') },
        { tripId: sampleTrip.id, category: 'stay', label: 'Hotel Seine Paris (6 nights)', amount: 780.00, date: new Date('2025-07-01') },
        { tripId: sampleTrip.id, category: 'food', label: 'Paris dining budget', amount: 350.00, date: new Date('2025-07-01') },
        { tripId: sampleTrip.id, category: 'activity', label: 'Eiffel Tower tickets', amount: 45.00, date: new Date('2025-07-02') },
      ],
    });

    await prisma.checklistItem.createMany({
      data: [
        { tripId: sampleTrip.id, userId: user1.id, itemName: 'Passport', category: 'documents', isPacked: true },
        { tripId: sampleTrip.id, userId: user1.id, itemName: 'Travel insurance', category: 'documents', isPacked: true },
        { tripId: sampleTrip.id, userId: user1.id, itemName: 'Universal power adapter', category: 'electronics', isPacked: false },
        { tripId: sampleTrip.id, userId: user1.id, itemName: 'Lightweight jacket', category: 'clothing', isPacked: false },
        { tripId: sampleTrip.id, userId: user1.id, itemName: 'Sunscreen SPF 50', category: 'toiletries', isPacked: false },
      ],
    });

    await prisma.tripNote.createMany({
      data: [
        { tripId: sampleTrip.id, userId: user1.id, content: 'Remember to validate Europass on first use! Do NOT forget this.', stopId: parisStop.id },
        { tripId: sampleTrip.id, userId: user1.id, content: 'Look into the Rome Free Walking Tours — highly rated on TripAdvisor.' },
      ],
    });

    console.log(`✅ Created sample trip: "${sampleTrip.name}"`);
  } else {
    console.log('ℹ️  Sample trip already exists, skipping');
  }

  console.log('');
  console.log('🎉 Seed complete!');
  console.log('   Demo user:  demo@traveloop.com / password123');
  console.log('   Admin user: admin@traveloop.com / demo1234');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
