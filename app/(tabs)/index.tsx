import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl, Pressable } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { useCallback, useEffect, useState } from 'react';
import { Order, OrderService } from '@/services/OrderService';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen() {
  const { user, accessToken, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      if (!accessToken) return;
      const data = await OrderService.getOrders(accessToken);
      setOrders(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (accessToken) fetchOrders();
  }, [accessToken, fetchOrders]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const handleCreateMockOrder = async () => {
    if (user && accessToken) {
      setLoading(true);
      await OrderService.createMockOrder(accessToken);
      await fetchOrders();
    }
  };

  const handleLogout = () => logout();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return '#F59E0B';
      case 'CONFIRMED': return '#3B82F6';
      case 'IN_TRANSIT': return '#8B5CF6';
      case 'DELIVERED': return '#10B981';
      default: return '#6B7280';
    }
  };

  const renderOrderItem = ({ item }: { item: Order }) => (
    <View className="bg-white rounded-xl p-4">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-sm font-bold text-slate-700">
          #{item.id.substring(0, 6).toUpperCase()}
        </Text>
        <View className="px-2 py-1 rounded-full" style={{ backgroundColor: getStatusColor(item.status) }}>
          <Text className="text-white text-[10px] font-bold">{item.status}</Text>
        </View>
      </View>

      <View className="mb-3">
        <View className="flex-row items-center gap-2">
          <Ionicons name="location-outline" size={16} color="#E8611A" />
          <Text className="text-sm text-slate-600 flex-1" numberOfLines={1}>
            {item.pickupAddress}
          </Text>
        </View>
        <View className="h-4 border-l border-slate-200 my-1 ml-[7.5px]" />
        <View className="flex-row items-center gap-2">
          <Ionicons name="flag-outline" size={16} color="#2478CC" />
          <Text className="text-sm text-slate-600 flex-1" numberOfLines={1}>
            {item.deliveryAddress}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center justify-between border-t border-slate-100 pt-3">
        <Text className="text-lg font-bold text-slate-900">R$ {item.price.toFixed(2)}</Text>
        <Pressable className="bg-slate-100 px-3 py-2 rounded-lg">
          <Text className="text-slate-700 font-semibold text-xs">Ver Detalhes</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <View className="px-5 py-4 bg-white flex-row items-center justify-between border-b border-slate-200">
        <View>
          <Text className="text-lg font-bold text-slate-900">Olá, {user?.name || user?.email || "Entregador"}</Text>
          <Text className="text-sm text-slate-500">Você tem {orders.length} pedidos disponíveis</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} className="p-2">
          <Ionicons name="log-out-outline" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {loading && !refreshing ? (
        <View className="mt-5">
          <ActivityIndicator size="large" color="#E8611A" />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrderItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          contentContainerStyle={{ padding: 16 }}
          ItemSeparatorComponent={() => <View className="h-4" />}
          ListEmptyComponent={
            <View className="items-center justify-center py-10">
              <Text className="mb-4 text-slate-500">Nenhum pedido encontrado</Text>
              <Pressable className="h-12 rounded-lg bg-orange-600 items-center justify-center px-4" onPress={handleCreateMockOrder}>
                <Text className="text-white font-semibold text-base">Criar Pedido Teste</Text>
              </Pressable>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
