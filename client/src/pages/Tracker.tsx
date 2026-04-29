import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapView } from "@/components/Map";
import { useState } from "react";
import { Loader2, MapPin, AlertTriangle, Download, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import type { RouteComponentProps } from "wouter";

export default function Tracker(props: RouteComponentProps<{ deviceId: string }>) {
  const deviceId = props.params.deviceId;
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const deviceIdNum = parseInt(deviceId, 10);

  const { data: devices } = trpc.device.list.useQuery();
  const { data: latestLocation } = trpc.location.latest.useQuery(
    { deviceId: deviceIdNum },
    { enabled: !!deviceIdNum, refetchInterval: 5000 }
  );
  const { data: locationHistory } = trpc.location.history.useQuery(
    { deviceId: deviceIdNum, limit: 100 },
    { enabled: !!deviceIdNum, refetchInterval: 10000 }
  );
  const { data: alerts } = trpc.location.alerts.useQuery(
    { deviceId: deviceIdNum, limit: 50 },
    { enabled: !!deviceIdNum, refetchInterval: 15000 }
  );

  const device = devices?.find((d) => d.id === deviceIdNum);

  if (!device) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertTriangle className="mb-4 h-12 w-12 text-yellow-500" />
            <h3 className="mb-2 text-lg font-semibold">Dispositivo não encontrado</h3>
            <Button onClick={() => navigate("/")} className="mt-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar ao Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{device.deviceName}</h1>
              <p className="mt-1 text-sm text-gray-600">
                Status:{" "}
                <span
                  className={`font-semibold ${
                    device.isActive === "true" ? "text-green-600" : "text-gray-600"
                  }`}
                >
                  {device.isActive === "true" ? "Ativo" : "Inativo"}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Tabs defaultValue="map" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="map">Mapa</TabsTrigger>
            <TabsTrigger value="history">Histórico</TabsTrigger>
            <TabsTrigger value="alerts">Alertas</TabsTrigger>
          </TabsList>

          {/* Map Tab */}
          <TabsContent value="map" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Localização em Tempo Real</CardTitle>
                <CardDescription>
                  Última atualização:{" "}
                  {latestLocation
                    ? new Date(latestLocation.timestamp).toLocaleString("pt-BR")
                    : "Sem dados"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {latestLocation ? (
                  <div className="space-y-4">
                    <div className="h-96 w-full rounded-lg border border-gray-200 bg-gray-50">
                      <MapView
                        onMapReady={(map: any) => {
                          const lat = parseFloat(latestLocation.latitude);
                          const lng = parseFloat(latestLocation.longitude);
                          map.setCenter({ lat, lng });
                          map.setZoom(15);

                          if (locationHistory && locationHistory.length > 1) {
                            const path = locationHistory
                              .map((loc) => ({
                                lat: parseFloat(loc.latitude),
                                lng: parseFloat(loc.longitude),
                              }))
                              .reverse();

                            new window.google.maps.Polyline({
                              path,
                              geodesic: true,
                              strokeColor: "#00FFFF",
                              strokeOpacity: 0.7,
                              strokeWeight: 2,
                              map,
                            });
                          }

                          new window.google.maps.Marker({
                            position: { lat, lng },
                            map,
                            title: device.deviceName,
                          });
                        }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                      <Card className="bg-gray-50">
                        <CardContent className="pt-6">
                          <p className="text-xs text-gray-600">Latitude</p>
                          <p className="text-lg font-semibold">
                            {parseFloat(latestLocation.latitude).toFixed(6)}
                          </p>
                        </CardContent>
                      </Card>
                      <Card className="bg-gray-50">
                        <CardContent className="pt-6">
                          <p className="text-xs text-gray-600">Longitude</p>
                          <p className="text-lg font-semibold">
                            {parseFloat(latestLocation.longitude).toFixed(6)}
                          </p>
                        </CardContent>
                      </Card>
                      <Card className="bg-gray-50">
                        <CardContent className="pt-6">
                          <p className="text-xs text-gray-600">Precisão</p>
                          <p className="text-lg font-semibold">
                            {latestLocation.accuracy
                              ? `${parseFloat(latestLocation.accuracy).toFixed(1)}m`
                              : "N/A"}
                          </p>
                        </CardContent>
                      </Card>
                      <Card className="bg-gray-50">
                        <CardContent className="pt-6">
                          <p className="text-xs text-gray-600">Altitude</p>
                          <p className="text-lg font-semibold">
                            {latestLocation.altitude
                              ? `${parseFloat(latestLocation.altitude).toFixed(1)}m`
                              : "N/A"}
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="mb-4 h-8 w-8 animate-spin text-gray-400" />
                    <p className="text-gray-600">Aguardando primeira localização...</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Histórico de Localizações</CardTitle>
                    <CardDescription>
                      {locationHistory?.length || 0} registros encontrados
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Exportar
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {locationHistory && locationHistory.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900">
                            Data/Hora
                          </th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900">
                            Latitude
                          </th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900">
                            Longitude
                          </th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-900">
                            Precisão
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {locationHistory.map((loc, idx) => (
                          <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-3 text-gray-600">
                              {new Date(loc.timestamp).toLocaleString("pt-BR")}
                            </td>
                            <td className="px-4 py-3 font-mono text-gray-900">
                              {parseFloat(loc.latitude).toFixed(6)}
                            </td>
                            <td className="px-4 py-3 font-mono text-gray-900">
                              {parseFloat(loc.longitude).toFixed(6)}
                            </td>
                            <td className="px-4 py-3 text-gray-600">
                              {loc.accuracy ? `${parseFloat(loc.accuracy).toFixed(1)}m` : "N/A"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <MapPin className="mb-4 h-8 w-8 text-gray-300" />
                    <p className="text-gray-600">Nenhuma localização registrada ainda</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Alerts Tab */}
          <TabsContent value="alerts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Alertas</CardTitle>
                <CardDescription>
                  {alerts?.length || 0} alertas registrados
                </CardDescription>
              </CardHeader>
              <CardContent>
                {alerts && alerts.length > 0 ? (
                  <div className="space-y-3">
                    {alerts.map((alert, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 rounded-lg border border-gray-200 p-4"
                      >
                        <div
                          className={`mt-1 h-3 w-3 rounded-full ${
                            alert.alertType === "device_online"
                              ? "bg-green-500"
                              : alert.alertType === "device_offline"
                                ? "bg-red-500"
                                : "bg-yellow-500"
                          }`}
                        />
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">
                            {alert.alertType === "device_online"
                              ? "Dispositivo Online"
                              : alert.alertType === "device_offline"
                                ? "Dispositivo Offline"
                                : "Movimento Inusitado"}
                          </p>
                          <p className="text-sm text-gray-600">{alert.message}</p>
                          <p className="mt-1 text-xs text-gray-500">
                            {new Date(alert.createdAt).toLocaleString("pt-BR")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <AlertTriangle className="mb-4 h-8 w-8 text-gray-300" />
                    <p className="text-gray-600">Nenhum alerta registrado</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
