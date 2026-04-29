import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Loader2, Plus, MapPin, AlertCircle, Clock } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [deviceName, setDeviceName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const { data: devices, isLoading: devicesLoading, refetch: refetchDevices } = trpc.device.list.useQuery();
  const createDeviceMutation = trpc.device.create.useMutation({
    onSuccess: () => {
      setDeviceName("");
      setIsCreating(false);
      refetchDevices();
    },
  });

  const handleCreateDevice = async () => {
    if (!deviceName.trim()) return;
    await createDeviceMutation.mutateAsync({ deviceName });
  };

  const handleViewDevice = (deviceId: number) => {
    navigate(`/tracker/${deviceId}`);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Rastreador de Dispositivos</h1>
              <p className="mt-2 text-sm text-gray-600">
                Bem-vindo, <span className="font-semibold">{user?.name || "Usuário"}</span>
              </p>
            </div>
            <Dialog open={isCreating} onOpenChange={setIsCreating}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Novo Dispositivo
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Registrar Novo Dispositivo</DialogTitle>
                  <DialogDescription>
                    Digite um nome para identificar o dispositivo que será rastreado.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="Ex: Meu iPhone, Celular do João..."
                    value={deviceName}
                    onChange={(e) => setDeviceName(e.target.value)}
                  />
                  <Button
                    onClick={handleCreateDevice}
                    disabled={!deviceName.trim() || createDeviceMutation.isPending}
                    className="w-full"
                  >
                    {createDeviceMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Criando...
                      </>
                    ) : (
                      "Criar Dispositivo"
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {devicesLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        ) : devices && devices.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {devices.map((device) => (
              <Card
                key={device.id}
                className="cursor-pointer transition-all hover:shadow-lg hover:border-blue-300"
                onClick={() => handleViewDevice(device.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{device.deviceName}</CardTitle>
                      <CardDescription className="text-xs text-gray-500">
                        ID: {device.id}
                      </CardDescription>
                    </div>
                    <div
                      className={`h-3 w-3 rounded-full ${
                        device.isActive === "true" ? "bg-green-500" : "bg-gray-300"
                      }`}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="h-4 w-4" />
                    <span>
                      {device.lastLocationUpdate
                        ? new Date(device.lastLocationUpdate).toLocaleString("pt-BR")
                        : "Sem localização"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock className="h-3 w-3" />
                    <span>Criado em {new Date(device.createdAt).toLocaleDateString("pt-BR")}</span>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewDevice(device.id);
                    }}
                  >
                    Ver Rastreamento
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="mb-4 h-12 w-12 text-gray-300" />
              <h3 className="mb-2 text-lg font-semibold text-gray-900">Nenhum dispositivo registrado</h3>
              <p className="mb-6 text-center text-sm text-gray-600">
                Comece criando um novo dispositivo para começar a rastrear.
              </p>
              <Button onClick={() => setIsCreating(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Criar Primeiro Dispositivo
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
