// next.config.ts sends requests for absent clips, sounds and models here.
// An empty 204 instead of a 404 keeps the browser console clean.
export const GET = () => new Response(null, { status: 204 });
