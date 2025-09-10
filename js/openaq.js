// Minimal OpenAQ API helper
const OpenAQ = (()=>{
  const BASE = 'https://api.openaq.org/v2/measurements';

  async function fetchRecentMeasurements({country, city, parameter='pm25', limit=200}={}){
    const url = new URL(BASE);
    if(country) url.searchParams.set('country', country);
    if(city) url.searchParams.set('city', city);
    url.searchParams.set('parameter', parameter);
    url.searchParams.set('limit', String(limit));
    url.searchParams.set('sort', 'desc');
    url.searchParams.set('order_by', 'date');

    const res = await fetch(url.toString());
    if(!res.ok) throw new Error('OpenAQ request failed');
    const json = await res.json();
    // Map to a simplified row structure for downstream processing
    const items = (json.results||[]).map(r=>({
      pm25: r.value,
      pm10: r.parameter==='pm10'? r.value : null,
      temperature: null,
      humidity: null,
      latitude: r.coordinates?.latitude ?? null,
      longitude: r.coordinates?.longitude ?? null,
      date: r.date?.utc ?? null
    }));
    return items;
  }

  return { fetchRecentMeasurements };
})();


