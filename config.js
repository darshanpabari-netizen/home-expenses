// Public app settings. Nothing secret here: the private key is only in the family link.
self.HX_CONFIG = {
  apiUrl: 'https://script.google.com/macros/s/AKfycbzDqtx0UnNdmHOb8oc635JV_c7k9iyc9NYSoARAR5WccYbuqkf9Ykg_PrqZHTAJ2a-X/exec',
  // Filled in when Firebase is set up (Project settings > General > Your apps > Web app config)
  firebase: null,
  // Firebase > Project settings > Cloud Messaging > Web Push certificates > Key pair
  vapidKey: ''
};
