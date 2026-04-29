import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Loader2, MapPin, Shield, Zap } from "lucide-react";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Background Grid */}
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage:
            "linear-gradient(0deg, transparent 24%, rgba(0, 255, 255, 0.05) 25%, rgba(0, 255, 255, 0.05) 26%, transparent 27%, transparent 74%, rgba(0, 255, 255, 0.05) 75%, rgba(0, 255, 255, 0.05) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(0, 255, 255, 0.05) 25%, rgba(0, 255, 255, 0.05) 26%, transparent 27%, transparent 74%, rgba(0, 255, 255, 0.05) 75%, rgba(0, 255, 255, 0.05) 76%, transparent 77%, transparent)",
          backgroundSize: "50px 50px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="mb-6 flex justify-center">
            <div className="rounded-lg border-2 border-cyan-300 bg-white p-4">
              <MapPin className="h-12 w-12 text-cyan-500" />
            </div>
          </div>
          <h1 className="text-5xl font-black text-gray-900">Rastreador Termux</h1>
          <p className="mt-4 text-xl text-gray-600">Rastreamento de dispositivos Android em tempo real</p>
        </div>

        {/* Features */}
        <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-cyan-50">
              <MapPin className="h-6 w-6 text-cyan-500" />
            </div>
            <h3 className="mb-2 font-semibold text-gray-900">Localização Precisa</h3>
            <p className="text-sm text-gray-600">Rastreamento GPS em tempo real com precisão de metros</p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-pink-50">
              <Shield className="h-6 w-6 text-pink-500" />
            </div>
            <h3 className="mb-2 font-semibold text-gray-900">Seguro</h3>
            <p className="text-sm text-gray-600">Autenticação OAuth e tokens únicos por dispositivo</p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-cyan-50">
              <Zap className="h-6 w-6 text-cyan-500" />
            </div>
            <h3 className="mb-2 font-semibold text-gray-900">Rápido</h3>
            <p className="text-sm text-gray-600">Atualização contínua com latência mínima</p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button
            size="lg"
            className="gap-2 bg-gray-900 text-white hover:bg-gray-800"
            onClick={() => (window.location.href = getLoginUrl())}
          >
            Começar Rastreamento
          </Button>
          <p className="mt-4 text-sm text-gray-600">Faça login com sua conta Manus para começar</p>
        </div>
      </div>
    </div>
  );
}
