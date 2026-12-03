# Zero Drift Cloud Consulting

A responsive Next.js consulting website for Chad Lyon, focused on software
delivery, cloud platforms, and DevOps modernization. The public website is
`https://www.zerodriftcloud.com`.

## Run locally

```sh
npm ci
npm run dev
```

The site runs at `http://localhost:3000`. To enable inquiry delivery, copy
`.env.example` to `.env.local` and configure a Resend API key, a verified sender
address, and the inbox that should receive inquiries. Without these values, the
form returns a clear setup message and provides Chad's email address as a
fallback.

The chat bubble connects to `wss://chat.zerodriftcloud.com/`. For local
development, set `NEXT_PUBLIC_CHAT_WS_URL` in `.env.local` before starting the
site. Next.js embeds this public URL in the client bundle at build time; when
building the Docker image, override it with
`--build-arg NEXT_PUBLIC_CHAT_WS_URL=wss://your-chat-host/` if needed.

## Deploy with Docker on Amazon Linux 2023

The image targets `linux/amd64`, runs on Node.js 20, and listens on port 3000.
Install Docker on the AL2023 instance, then build and run the container from
the repository:

```sh
docker build --platform linux/amd64 -t zerodriftcloud .
docker run -d --name zerodriftcloud --restart unless-stopped \
  -p 3000:3000 \
  -e RESEND_API_KEY=re_your_api_key \
  -e "RESEND_FROM_EMAIL=Zero Drift Cloud Consulting <clyon@zerodriftcloud.com>" \
  -e CONTACT_EMAIL=clyon@zerodriftcloud.com \
  zerodriftcloud
```

Allow inbound TCP traffic to port 3000 in the instance security group, or place
the container behind a TLS-terminating reverse proxy or load balancer. Supply
email credentials at runtime rather than baking them into the image.
