type WorkerEnvironment = {
  API_ORIGIN?: string;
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

    const apiOrigin = env.API_ORIGIN?.trim();
    if (!apiOrigin) {
      return Response.json(
        { message: 'لم يتم ضبط عنوان API بعد. أضف API_ORIGIN بعد نشر الخادم.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    try {
      const backendUrl = new URL(apiOrigin);
      backendUrl.pathname = requestUrl.pathname.slice('/api'.length);
      backendUrl.search = requestUrl.search;
      const upstreamRequest = new Request(backendUrl, request);
      const upstreamResponse = await fetch(upstreamRequest, { redirect: 'manual' });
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
