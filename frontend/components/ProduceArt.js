// components/ProduceArt.js
// Real local photography from /public/images for all 35 grocery items

const IMAGE_BY_ID = {
  p1: "/images/tomatoes.jpg",
  p2: "/images/onions.jpg",
  p3: "/images/spinach.jpg",
  p4: "/images/milk.jpg",
  p5: "/images/mangoes.jpg",
  p6: "/images/bananas.jpg",
  p7: "/images/rice.jpg",
  p8: "/images/potatoes.jpg",
  p9: "/images/carrots.jpg",
  p10: "/images/cucumber.jpg",
  p11: "/images/capsicum.jpg",
  p12: "/images/cauliflower.jpg",
  p13: "/images/broccoli.jpg",
  p14: "/images/garlic.jpg",
  p15: "/images/ginger.jpg",
  p16: "/images/chillies.jpg",
  p17: "/images/brinjal.jpg",
  p18: "/images/apples.jpg",
  p19: "/images/oranges.jpg",
  p20: "/images/grapes.jpg",
  p21: "/images/watermelon.jpg",
  p22: "/images/papaya.jpg",
  p23: "/images/pomegranate.jpg",
  p24: "/images/coriander.jpg",
  p25: "/images/mint.jpg",
  p26: "/images/cabbage.jpg",
  p27: "/images/curd.jpg",
  p28: "/images/paneer.jpg",
  p29: "/images/eggs.jpg",
  p30: "/images/butter.jpg",
  p31: "/images/atta.jpg",
  p32: "/images/toordal.jpg",
  p33: "/images/basmati.jpg",
  p34: "/images/peanuts.jpg",
  p35: "/images/lemon.jpg",
};

const KEYWORD_IMAGES = [
  ["tomato", "/images/tomatoes.jpg"],
  ["onion", "/images/onions.jpg"],
  ["spinach", "/images/spinach.jpg"],
  ["milk", "/images/milk.jpg"],
  ["mango", "/images/mangoes.jpg"],
  ["banana", "/images/bananas.jpg"],
  ["basmati", "/images/basmati.jpg"],
  ["rice", "/images/rice.jpg"],
  ["potato", "/images/potatoes.jpg"],
  ["carrot", "/images/carrots.jpg"],
  ["cucumber", "/images/cucumber.jpg"],
  ["capsicum", "/images/capsicum.jpg"],
  ["cauliflower", "/images/cauliflower.jpg"],
  ["broccoli", "/images/broccoli.jpg"],
  ["garlic", "/images/garlic.jpg"],
  ["ginger", "/images/ginger.jpg"],
  ["chilli", "/images/chillies.jpg"],
  ["brinjal", "/images/brinjal.jpg"],
  ["eggplant", "/images/brinjal.jpg"],
  ["apple", "/images/apples.jpg"],
  ["orange", "/images/oranges.jpg"],
  ["grape", "/images/grapes.jpg"],
  ["watermelon", "/images/watermelon.jpg"],
  ["papaya", "/images/papaya.jpg"],
  ["pomegranate", "/images/pomegranate.jpg"],
  ["coriander", "/images/coriander.jpg"],
  ["mint", "/images/mint.jpg"],
  ["cabbage", "/images/cabbage.jpg"],
  ["curd", "/images/curd.jpg"],
  ["dahi", "/images/curd.jpg"],
  ["paneer", "/images/paneer.jpg"],
  ["egg", "/images/eggs.jpg"],
  ["butter", "/images/butter.jpg"],
  ["atta", "/images/atta.jpg"],
  ["wheat", "/images/atta.jpg"],
  ["dal", "/images/toordal.jpg"],
  ["peanut", "/images/peanuts.jpg"],
  ["lemon", "/images/lemon.jpg"],
];

function resolveImage(id, name = "", image = "") {
  if (image) return image;
  if (id && IMAGE_BY_ID[id]) return IMAGE_BY_ID[id];
  const n = name.toLowerCase();
  const match = KEYWORD_IMAGES.find(([kw]) => n.includes(kw));
  return match ? match[1] : "/images/tomatoes.jpg";
}

export function ProduceArt({ id, name = "", image = "", priority = false }) {
  const src = resolveImage(id, name, image);

  return (
    <img
      src={src}
      alt={name || "Fresh farm produce"}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: "center",
        display: "block",
        borderRadius: "inherit",
        background: "var(--surface-subtle)",
      }}
    />
  );
}
