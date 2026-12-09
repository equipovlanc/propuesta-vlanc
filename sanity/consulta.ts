// Consulta de la propuesta. Fichero compartido con el Studio: se copia tal cual a
// <studio>/vive/consulta.ts (scripts/esquema_igual.py exige que sean idénticos).
// - La web la usa para cargar la propuesta publicada (App.tsx).
// - El Studio (espacio VIVE VLANC, vive/vista.tsx) evalúa PROPOSAL_PROJECTION sobre el borrador que se está
//   editando y manda el resultado a la web por postMessage: así la vista se actualiza mientras se escribe.
// Las únicas referencias que sigue son `asset->url` (imágenes, vídeos e iconos); si se añade otra, la vista
// del Studio tiene que saber traerla.

export const PROPOSAL_PROJECTION = `{
  ...,
  "hero": hero{..., "bgVideo": bgVideo.asset->url},
  "logos": logos{
    "smallLogo": smallLogo.asset->url, 
    "mainLogo": mainLogo.asset->url, 
    "finalLogo": finalLogo.asset->url,
    "finalLogoVideo": finalLogoVideo.asset->url
  },
  "index": index{..., "image": {"src": image.asset->url, "opacity": image.overlayOpacity}},
  "situation": situation{..., "image": {"src": image.asset->url, "opacity": image.overlayOpacity}},
  "mission": mission{..., "image": {"src": image.asset->url, "opacity": image.overlayOpacity}, "video": video.asset->url},
  "team": team{..., "members": members[]{..., "image": {"src": image.asset->url, "opacity": image.overlayOpacity}}},
  "testimonials": testimonials{..., "items": items[]{..., "img": {"src": img.asset->url, "opacity": img.overlayOpacity}}},
  "scopeIntro": scopeIntro{..., "image": {"src": image.asset->url, "opacity": image.overlayOpacity}, "video": video.asset->url},
  "scopePhases": scopePhases{..., phases[]{..., "image": {"src": image.asset->url, "opacity": image.overlayOpacity}, "video": video.asset->url}},
  "specialOffers": specialOffers{
    ..., 
    conditionalOffer,
    launchOffer,
    "callToAction": callToAction{..., "image": {"src": image.asset->url, "opacity": image.overlayOpacity}},
    "popupVideo": popupVideo.asset->url,
    "overlayLogo": overlayLogo.asset->url
  },
  "payment": payment{..., "image": {"src": image.asset->url, "opacity": image.overlayOpacity}},
  "dividerSlide": dividerSlide{..., "image": {"src": image.asset->url, "opacity": image.overlayOpacity}, "video": video.asset->url},
  "guarantees": guarantees{..., "items": items[]{..., isActive, "icon": icon.asset->url}},
  "premiumServices": premiumServices{..., services[]{..., isActive, extraNote, showExtraNote, "image": {"src": image.asset->url, "opacity": image.overlayOpacity}}},
  "contact": contact{
    ..., 
    "image": {"src": image.asset->url, "opacity": image.overlayOpacity}, 
    "phone": phone{
        ...,
        "landline": landline{..., "icon": icon.asset->url},
        "mobile": mobile{..., "icon": icon.asset->url}
    },
    "rrss": rrss[]{..., "icon": icon.asset->url}
  }
}`;

export const PROPOSAL_QUERY = `*[_type == "proposal" && slug.current == $slug][0]${PROPOSAL_PROJECTION}`;
