export async function POST(request) {
  // Compat endpoint. Redirects runtime requests to the new production route.
  const leadRoute = new URL("/api/leads", request.url);
  return Response.redirect(leadRoute, 307);
}
