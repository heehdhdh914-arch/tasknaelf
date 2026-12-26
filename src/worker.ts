type WorkerEnvironment = {
  API_ORIGIN: string;
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
};

const API_PREFIX = '/api/';

const worker = {
  async fetch(request: Request, env: WorkerEnvironment): Promise<Response> {
    const requestUrl = new URL(request.url);

    if (!requestUrl.pathname.startsWith(API_PREFIX)) {
      return env.ASSETS.fetch(request);
    }

    const backendUrl = new URL(
      `${requestUrl.pathname.slice('/api'.length)}${requestUrl.search}`,
      env.API_ORIGIN,
    );

    try {
      const upstreamRequest = new Request(backendUrl, request);
      const upstreamResponse = await fetch(upstreamRequest);
      const headers = new Headers(upstreamResponse.headers);
      headers.set('cache-control', 'no-store');

      return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers,
      });
    } catch {
      return Response.json(
        { message: 'تعذّر الوصول إلى خادم الحجوزات. حاول مرة أخرى بعد قليل.' },
        { status: 502, headers: { 'Cache-Control': 'no-store' } },
      );
    }
  },
};

export default worker;
