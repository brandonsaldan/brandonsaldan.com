import type { APIRoute } from 'astro';
import { get } from '@vercel/blob';

export const prerender = false;

const headers = {
    'Cache-Control': 'private, no-cache',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow'
};

export const GET: APIRoute = async ({ params, request }) => {
    const filename = params.filename;
    if (!filename || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(filename)) {
        return new Response('Not found', { status: 404, headers });
    }

    const result = await get(`shared/${filename}.pdf`, {
        access: 'private',
        ifNoneMatch: request.headers.get('if-none-match') ?? undefined
    });

    if (!result) {
        return new Response('Not found', { status: 404, headers });
    }

    const responseHeaders = { ...headers, ETag: result.blob.etag };
    if (result.statusCode === 304) {
        return new Response(null, { status: 304, headers: responseHeaders });
    }

    return new Response(result.stream, {
        headers: { ...responseHeaders, 'Content-Type': 'application/pdf' }
    });
};
