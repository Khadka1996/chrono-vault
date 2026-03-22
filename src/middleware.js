import { NextResponse } from 'next/server';

export function middleware(request) {
  // Check if the request is an API request
  if (request.nextUrl.pathname.startsWith('/api/')) {
    // Get the path after /api/
    const path = request.nextUrl.pathname.replace('/api/', '');
    const queryString = request.nextUrl.search;

    // Create the backend URL
    const backendUrl = `http://localhost:5000/api/${path}${queryString}`;

    // Clone headers and add necessary CORS headers if needed
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('host', 'localhost:5000');

    // Forward the request to the backend
    return fetch(backendUrl, {
      method: request.method,
      headers: requestHeaders,
      body: request.body,
    }).then((res) => {
      // Clone the response
      const response = new NextResponse(res.body, {
        status: res.status,
        statusText: res.statusText,
        headers: res.headers,
      });

      // Add CORS headers for client-side requests
      response.headers.set('Access-Control-Allow-Origin', '*');
      response.headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      response.headers.set('Access-Control-Allow-Headers', 'Content-Type,Authorization');

      return response;
    }).catch((error) => {
      console.error('Middleware proxy error:', error);
      return NextResponse.json(
        { error: 'Failed to proxy API request' },
        { status: 502 }
      );
    });
  }

  // For non-API requests, continue normally
  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*'],
};
