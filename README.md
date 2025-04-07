# Propex

## Overview

Propex aims to revolutionize real estate investment by enabling fractional ownership of lease contracts through NFT-based tokens. The updated Propex v2 model focuses on legal compliance by eliminating direct sale of securities, and streamlining onboarding by removing KYC. Key objectives include:
Accessibility: Let users invest in fractional lease ownership through NFTs.

- Compliance: Avoid direct sale of securities by tokenizing Series LLC ownership.
- Liquidity: Replace earnings distribution with a secondary NFT marketplace.
- Simplified Onboarding: Remove mandatory KYC to ease access.
- Owner Participation: Allow property owners to list their properties for tokenization.
- Scalability: Implement Series LLCs under a master LLC owned by Propex.
- Interoperability: Build the NFT marketplace using OpenSea or Rarible APIs.

## Design & Platform References:

- https://fabrica.land/
- https://www.binaryx.com/
- https://www.lofty.ai/
- https://goro.id/marketplace

## Related Docs

- User flow: https://www.figma.com/board/hvSLRK7PJpropN2TFffTByoszF/Propex-Flow?node-id=0-1&t=IMbFHQbItUEIN59j-1
- Figma: https://www.figma.com/design/d8tTmYbCpntpKQciPt1fWh/Propex-App-Design?node-id=376-180&t=b7chjhPiY3uQCGh7-1

# For Developers

## Techstack

- [Next.js](https://nextjs.org/docs) -> react framework
- [Tailwindcss](https://tailwindcss.com/docs/theme) -> styling
- [Jotai](https://jotai.org/) -> gloabal state management
- [Axios](https://axios-http.com/docs/example) -> http request
- [Tanstack react query](https://tanstack.com/query/latest/docs/framework/react/quick-start) -> data fetchhing and caching
- [Motion](https://motion.dev/docs/react-quick-start) -> animation
- [Mapbox](https://docs.mapbox.com/mapbox-gl-js/guides) -> map

## Repo Docs

- if you want to create page you can add to `app/(routes)` folder
- if you want to create types/interface you can go to `app/_types` folder, create new interface, and dont forget to export
- if you want to create global state you can go to `app/_stores` folder, create new global state, oh ya btw we use jotai for global state management, of course you can use react context, if you use react context you should create the context file in `app/_providers` folder and dont forget to register it into `app/provider.tsx`
- if you want to create function to hit api you can go to `app/_services` folder, see the example
- if you want to create provider you can go to `app/_providers` folder, create new providers and register it into `app/providers.tsx`
- if you want to create utillity or reusable function you can go to `app/_libs` folder and create new utility
- if you want to create custom hook you can go to `app/_hooks` folder and create new custom hook
- if you want to create a component you can go to `app/_components` folder, see the example.
- if you want to custom tailwindcss config you can go to `style/theme.css` see tailwind v4 documentation about how to customize class
- if you want to add new images you can go to `public/images` folder, and dont forget the image name will always start with `img-...`.

### Feel free to add new folder, file, config or packages if needed
