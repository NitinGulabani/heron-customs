import type { NextConfig } from "next";

const allowedEnvironments = ["production", "staging"];
const isAllowedEnvironment = allowedEnvironments.includes(
  process.env.NEXT_PUBLIC_CONFIG || "",
);

const nextConfig: NextConfig = {
  reactCompiler: true,
  allowedDevOrigins: isAllowedEnvironment ? ["200.234.36.182"] : [],
  async rewrites() {
    if (!isAllowedEnvironment) {
      return [];
    }

    return [
      {
        source: "/backend/:path*",
        destination: "http://200.234.36.182:4000/:path*",
      },
    ];
  },
  images: {
    minimumCacheTTL: 5 * 24 * 60 * 60,

    remotePatterns: [
      {
        protocol: "http",
        hostname: "cdn.billaro.in",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.billaro.in",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "billaro.in",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "billaro-images.s3.eu-north-1.amazonaws.com",
        pathname: "/**",
      },
    ],
  },

  webpack(config) {
    const fileLoaderRule = config.module.rules.find((rule: any) =>
      rule.test?.test?.(".svg"),
    );

    config.module.rules.push(
      {
        ...fileLoaderRule,
        test: /\.svg$/i,
        resourceQuery: /url/,
      },
      {
        test: /\.svg$/i,
        issuer: fileLoaderRule.issuer,
        resourceQuery: {
          not: [...fileLoaderRule.resourceQuery.not, /url/],
        },
        use: [
          {
            loader: "@svgr/webpack",
            options: {
              svgoConfig: {
                plugins: [
                  {
                    name: "preset-default",
                    params: {
                      overrides: {
                        removeViewBox: false,
                      },
                    },
                  },
                ],
              },
            },
          },
        ],
      },
    );

    fileLoaderRule.exclude = /\.svg$/i;

    return config;
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
