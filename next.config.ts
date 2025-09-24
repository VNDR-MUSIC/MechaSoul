
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'vsd-public-bucket.storage.googleapis.com',
      },
       {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
      },
       {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'indiemedia.llc',
      },
      {
        protocol: 'https',
        hostname: 'adilo.bigcommand.com',
      },
      {
        protocol: 'https' ,
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
};

export default nextConfig;
