export default {
  async fetch(request, env) {
    const teams = [
      { name: "Time A", value: 45000000 },
      { name: "Time B", value: 60000000 },
      { name: "Time C", value: 30000000 },
      { name: "Time D", value: 120000000 },
      { name: "Time E", value: 85000000 }
    ];

    const url = new URL(request.url);
    if (url.pathname === '/teams') {
      return new Response(JSON.stringify(teams, null, 2), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
