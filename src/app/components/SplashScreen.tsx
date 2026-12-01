import { Logo } from "./shared/Logo";

/** Abertura: o símbolo se desenha e o app segue assim que a sessão carrega */
export default function SplashScreen() {
  return (
    <div className="ff-page flex flex-col items-center justify-center gap-5" style={{ paddingBottom: 0 }}>
      <Logo size={88} animated />
      <span className="ff-wordmark ff-splash-word text-2xl">FinanceFlow</span>
    </div>
  );
}
