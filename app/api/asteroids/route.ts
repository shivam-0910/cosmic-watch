export async function GET() {
  try {
    // Get today's date and a date range for asteroid feed
    const today = new Date();
    const startDate = today.toISOString().split('T')[0];
    
    // Get date 7 days from now for a good range of asteroids
    const endDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const apiKey = 'bJY1x3MUzJ4xiVrCbh6vbEl0X5eFFPLpiJh7tMSD';
    const url = `https://api.nasa.gov/neo/rest/v1/feed?start_date=${startDate}&end_date=${endDate}&api_key=${apiKey}`;

    const response = await fetch(url);
    const data = await response.json();

    // Parse and extract relevant asteroid information
    const asteroids: any[] = [];
    
    if (data.near_earth_objects) {
      Object.keys(data.near_earth_objects).forEach((date) => {
        data.near_earth_objects[date].forEach((asteroid: any) => {
          const closeApproachData = asteroid.close_approach_data[0];
          asteroids.push({
            id: asteroid.id,
            name: asteroid.name,
            diameter: asteroid.estimated_diameter.kilometers.estimated_diameter_max,
            isPotentiallyHazardous: asteroid.is_potentially_hazardous_asteroid,
            distanceKm: parseFloat(closeApproachData.miss_distance.kilometers),
            distanceMiles: parseFloat(closeApproachData.miss_distance.miles),
            velocityKmPerSec: parseFloat(closeApproachData.relative_velocity.kilometers_per_second),
            velocityMilesPerHour: parseFloat(closeApproachData.relative_velocity.miles_per_hour),
            closestApproachDate: closeApproachData.close_approach_date,
            orbitingBody: closeApproachData.orbiting_body,
          });
        });
      });
    }

    return Response.json({ asteroids });
  } catch (error) {
    console.error('Error fetching asteroid data:', error);
    return Response.json(
      { error: 'Failed to fetch asteroid data' },
      { status: 500 }
    );
  }
}
