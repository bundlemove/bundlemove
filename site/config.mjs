// Settings for the website. `npm run site -- --publish` refuses to build while a line below is empty.
export const site = {
  url: 'https://bundlemove.com/',
  // The address of the running service, for example https://hub.bundlemove.com. Empty: the map shows simulated trips only.
  hub: '',
  // Google tag (Tag Manager with Google Analytics). Loads only after a yes to statistics, and only at the address above. Empty: none.
  tag: 'GTM-PWWJ79MX',
  // Imprint (§ 5 DDG) and privacy notice. These details are public. Source: chattyflow.com/terms, section 1.1.
  legal: {
    name: 'Alden Peak Technologies',
    form: 'SUARL', // confirmed by the owner on 30 December 2026
    street: 'Immeuble Borj Khefacha', city: '5000 Monastir', country: 'TN',
    represented_by: 'Akram Khairallah', register: '1957904H', tax: '1957904H', capital: '1000 TND',
    email: 'info@bundlemove.com',
    // Representative in the EU (Art. 27 GDPR, Art. 13 DSA), name and address. Publishing stops while it is empty and a service is set above.
    eu_representative: '',
    host: 'Hostinger International Ltd., 61 Lordou Vironos Str., 6023 Larnaca', host_country: 'CY',
  },
};
