// 1) Pega aquí la configuración de tu app web de Firebase
//    (Consola de Firebase → Configuración del proyecto → Tus apps → SDK config).
//    Estos datos no son secretos: la seguridad la ponen las reglas de Firestore.
export const firebaseConfig = {
  apiKey: "PEGA_AQUI",
  authDomain: "TU-PROYECTO.firebaseapp.com",
  projectId: "TU-PROYECTO",
  storageBucket: "TU-PROYECTO.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:0000000000000000"
};

// 2) Correos que pueden usar la app. Mantén la misma lista en firestore.rules.
export const CORREOS_PERMITIDOS = [
  "TU_CORREO@gmail.com",
  "garcia.alcant@gmail.com",
  "santialonsob84@gmail.com",
  "salas90rosalia@gmail.com"
];
