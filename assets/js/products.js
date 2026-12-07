// Produktdata. Produkttabellen och produktsidorna byggs från den här listan.
// Lägg till en produkt genom att kopiera ett objekt och ge det ett unikt id.
// Fält markerade TODO är platshållare: byt ut dem mot riktiga uppgifter före publicering.
window.PRODUCTS = [
  {
    id: "u8core",
    name: "Ultim8HP Core",
    code: "U8CORE",
    category: "Core",
    status: "Launching",
    hideStatus: true, // visa inte statusbrickan på produktsidan
    fits: "ZF 8HP70 / 8HP75 / 8HP76",
    image: "assets/img/u8core.svg",
    photo: "assets/img/u8core-photo-v3.jpg", // stor bild på produktsidan; image används i listan
    tagline: "The backbone of the next-generation Ultim8HP bellhousings.",
    description: [
      "The Ultim8HP Core is the new backbone of an entirely new product line-up for the next generation Ultim8HP bellhousings.",
      "The U8Core serves as a generic interface for ALL 8HP70/75/76 transmissions, independent of engine manufacturer. Once installed, it is easy to change to any bellhousing interface in our offering, or to design and build your own.",
    ],
    features: [
      "Two-piece design: core and engine-specific interface",
      "One core for all 8HP70/75/76 transmissions",
      "Verified with 12 torque converters, 8HP45 to 8HP95",
      "Swap engine interface without removing the core",
    ],
    specs: [
      ["Transmission", "ZF 8HP70 / 8HP75 / 8HP76"],
      ["Torque converters", "12 verified (8HP45 – 8HP95)"],
      ["Material", "TODO"],
      ["Weight", "TODO"],
      ["Finish", "TODO"],
    ],
  },
  {
    id: "interface-a",
    name: "Bellhousing Interface A",
    code: "U8BH-A",
    category: "Interface",
    status: "Coming soon",
    fits: "TODO: engine family",
    image: "assets/img/interface.svg",
    tagline: "TODO: one line about this interface.",
    description: [
      "TODO: describe which engines this interface fits and what makes it special.",
    ],
    features: ["Bolts directly to the Ultim8HP Core", "TODO"],
    specs: [
      ["Engine", "TODO"],
      ["Requires", "Ultim8HP Core"],
      ["Starter position", "TODO"],
    ],
  },
  {
    id: "interface-b",
    name: "Bellhousing Interface B",
    code: "U8BH-B",
    category: "Interface",
    status: "Coming soon",
    fits: "TODO: engine family",
    image: "assets/img/interface.svg",
    tagline: "TODO: one line about this interface.",
    description: [
      "TODO: describe which engines this interface fits and what makes it special.",
    ],
    features: ["Bolts directly to the Ultim8HP Core", "TODO"],
    specs: [
      ["Engine", "TODO"],
      ["Requires", "Ultim8HP Core"],
      ["Starter position", "TODO"],
    ],
  },
  {
    id: "custom-interface",
    name: "Custom Interface Kit",
    code: "U8BH-CUSTOM",
    category: "Interface",
    status: "On request",
    fits: "Your engine",
    image: "assets/img/interface.svg",
    tagline: "Design and build your own bellhousing interface.",
    description: [
      "Building something nobody else has? The Ultim8HP Core gives you a documented, stable mounting face, so you only need to design the engine side.",
      "TODO: describe what the kit contains (drawings, CAD, blank plate, hardware) and how to order.",
    ],
    features: ["Documented core mounting face", "TODO"],
    specs: [
      ["Requires", "Ultim8HP Core"],
      ["Delivery", "TODO"],
    ],
  },
];

// Momentomvandlare (torque converters). "verified: true" visas som verifierad.
// Den gamla sajten säger 12 verifierade, från 8HP45 till 8HP95. Fyll i listan.
window.CONVERTERS = [
  { family: "8HP45", note: "Smallest verified", verified: true },
  { family: "TODO", note: "", verified: true },
  { family: "TODO", note: "", verified: true },
  { family: "8HP95", note: "Largest verified", verified: true },
  { family: "TODO", note: "In testing", verified: false },
];
