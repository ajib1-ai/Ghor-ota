// Firebase কনসোল থেকে পাওয়া মানগুলো এখানে বসান (README ধাপ ২)।
window.AG_CONFIG = {
  apiKey: "AIzaSyBqh0hyX9oC9oz10vu-B3WTjAwGNkritwI",
  authDomain: "amader-ghor.firebaseapp.com",
  projectId: "amader-ghor",
  storageBucket: "amader-ghor.firebasestorage.app",
  messagingSenderId: "569207627828",
  appId: "1:569207627828:web:c2dd471a3409257da1aa61",
  measurementId: "G-8H47G723WR"
};

// কলের জন্য ICE সার্ভার। STUN বিনামূল্যে। মোবাইল ডাটায় কল না লাগলে README-র TURN অংশ দেখুন।
window.AG_ICE = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  // সবার জন্য খোলা একটা বিনামূল্যের রিলে। অনিশ্চিত, কখনো বন্ধ হতে পারে। কল না লাগলে নিজের TURN বসান (README দেখুন)।
  { urls: ['turn:openrelay.metered.ca:80', 'turn:openrelay.metered.ca:443', 'turn:openrelay.metered.ca:443?transport=tcp'], username: 'openrelayproject', credential: 'openrelayproject' }
  // নিজের TURN যোগ করলে এখানে বসান, যেমন:
  // { urls: 'turn:YOUR_TURN_HOST:443?transport=tcp', username: 'USER', credential: 'PASS' }
];

/* নোটিফিকেশন (OneSignal)। ফাঁকা থাকলে ntfy দিয়ে চলবে। README-তে ধাপ দেওয়া আছে। */
window.AG_PUSH = { appId: '8c2811cd-99e0-4b82-a133-0defa27b40bd', proxy: '' }; /* proxy: নিজের Cloudflare Worker-এর ঠিকানা (server/push-worker.js)। REST কী কখনো অ্যাপে রাখা হবে না */


/* সংস্করণ: islamic: true হলে সারপ্রাইজ ও সহকারীতে ইসলামিক রীতির কথা থাকবে। সেটিংসে চাইলে বন্ধ করা যায়। */
window.AG_EDITION = { islamic: false, grant: 0, test: true, khola: true }; /* test: true হলে প্রতিবার ১০০০💎 (শুধু নিজের পরীক্ষার জন্য, বিক্রির সংস্করণে false)। khola: false হলে "খোলামেলা কথা" থাকে না */
/* বিক্রির সংস্করণ: required: true করলে অ্যাক্টিভেশন কোড ছাড়া অ্যাপ খুলবে না। url = নিজের Worker (server/activation-worker.js)। */
window.AG_LICENSE = { required: false, url: '' };
/* Google দিয়ে লগইন: google-client-id.txt থেকে APK বানানোর সময় বসে (ota-config.js-এ, তাই নেট-আপডেটে মুছে যায় না)। খালি থাকলে বোতাম দেখাবে না। */
window.AG_GOOGLE = window.AG_GOOGLE || { clientId: '' };
