import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";

// As chaves vêm do arquivo .env (veja .env.example)
/**
 * Em produção (Firebase Hosting) o login usa o próprio domínio do app como authDomain.
 * Se o app roda em *.web.app mas autentica em *.firebaseapp.com, navegadores que bloqueiam
 * armazenamento de terceiros (Safari, Chrome no celular, Firefox) perdem o resultado do
 * login por redirecionamento: a pessoa escolhe a conta e volta para a tela de login.
 * O Firebase Hosting já serve /__/auth/handler em qualquer domínio do projeto.
 */
function resolveAuthDomain(): string | undefined {
  const fromEnv = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined;
  if (typeof window === "undefined") return fromEnv;
  const host = window.location.hostname;
  const isFirebaseHosting = host.endsWith(".web.app") || host.endsWith(".firebaseapp.com");
  return isFirebaseHosting ? host : fromEnv;
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: resolveAuthDomain(),
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const missing = Object.entries(firebaseConfig)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missing.length > 0) {
  throw new Error(
    `Configuração do Firebase incompleta (${missing.join(", ")}). ` +
      "Copie .env.example para .env e preencha as variáveis VITE_FIREBASE_*."
  );
}

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
/**
 * Modo offline: os dados ficam guardados no aparelho (IndexedDB).
 * Sem internet o app mostra o que já foi carregado e aceita novos lançamentos,
 * que o Firestore envia sozinho quando a conexão volta. Funciona com várias abas abertas.
 */
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

/**
 * O Firestore aplica a gravação no cache local na hora (a tela já atualiza pelo onSnapshot),
 * mas a promessa só termina quando o servidor confirma. Sem internet isso só acontece
 * quando a conexão volta, e os formulários ficariam travados em "salvando".
 * Aqui: offline, devolve na hora; online, espera a confirmação por até 8 s.
 * A gravação continua na fila e é enviada sozinha quando a conexão voltar.
 */
const SERVER_ACK_TIMEOUT_MS = 8000;
export function queueWrite(write: Promise<unknown>): Promise<void> {
  write.catch((err) => console.error("Erro ao gravar no Firestore:", err));
  if (typeof navigator !== "undefined" && !navigator.onLine) return Promise.resolve();
  return Promise.race([
    write.then(() => undefined),
    new Promise<void>((resolve) => setTimeout(resolve, SERVER_ACK_TIMEOUT_MS)),
  ]);
}
