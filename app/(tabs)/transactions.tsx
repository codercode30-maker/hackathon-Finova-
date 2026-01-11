// app/(tabs)/transactions.tsx
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { 
  Receipt, 
  Trash2, 
  Repeat
} from 'lucide-react-native';

const CATEGORIES = [
  { name: 'Food', icon: '🍔', color: '#8B5CF6' },
  { name: 'Transport', icon: '🚗', color: '#EC4899' },
  { name: 'Shopping', icon: '🛍️', color: '#22D3EE' },
  { name: 'Bills', icon: '💡', color: '#F59E0B' },
  { name: 'Entertainment', icon: '🎮', color: '#10B981' },
  { name: 'Health', icon: '💊', color: '#EF4444' },
];

export default function TransactionsTab() {
  const [transactions, setTransactions] = useState([]);
  const [balance, setBalance] = useState(0);
  const [filterCategory, setFilterCategory] = useState('all');
  const [dateRange, setDateRange] = useState('all');

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await AsyncStorage.getItem('finova_data');
        if (result) {
          const data = JSON.parse(result);
          setTransactions(data.transactions || []);
          setBalance(data.balance || 0);
        }
      } catch (e) {
        console.log('No saved data');
      }
    };
    loadData();
  }, []);

  const filteredTransactions = transactions.filter(t => {
    if (filterCategory !== 'all' && t.category !== filterCategory) return false;
    if (dateRange !== 'all') {
      const date = new Date(t.date);
      const now = new Date();
      const daysDiff = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
      if (dateRange === '7days' && daysDiff > 7) return false;
      if (dateRange === '30days' && daysDiff > 30) return false;
    }
    return true;
  });

  const deleteTransaction = (id: string) => {
    const trans = transactions.find(t => t.id === id);
    if (!trans) return;
    Alert.alert('Delete Transaction', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const newTransactions = transactions.filter(t => t.id !== id);
          const newBalance = trans.type === 'income' 
            ? balance - trans.amount 
            : balance + trans.amount;
          
          setTransactions(newTransactions);
          setBalance(newBalance);
          
          try {
            const result = await AsyncStorage.getItem('finova_data');
            if (result) {
              const data = JSON.parse(result);
              data.transactions = newTransactions;
              data.balance = newBalance;
              await AsyncStorage.setItem('finova_data', JSON.stringify(data));
            }
          } catch (e) {
            console.log('Error updating storage');
          }
        }
      }
    ]);
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.title}>Transactions</Text>
        <Text style={s.subtitle}>View and manage your transactions</Text>
      </View>

      <View style={s.filterSection}>
        <View style={{flexDirection:'row', gap:8}}>
          <View style={s.pickerWrapper}>
            <Picker 
              selectedValue={filterCategory} 
              onValueChange={setFilterCategory} 
              style={s.picker} 
              dropdownIconColor="#94a3b8"
            >
              <Picker.Item label="All Categories" value="all" />
              {CATEGORIES.map(cat => 
                <Picker.Item key={cat.name} label={cat.name} value={cat.name} />
              )}
            </Picker>
          </View>
          <View style={s.pickerWrapper}>
            <Picker 
              selectedValue={dateRange} 
              onValueChange={setDateRange} 
              style={s.picker} 
              dropdownIconColor="#94a3b8"
            >
              <Picker.Item label="All Time" value="all" />
              <Picker.Item label="Last 7 Days" value="7days" />
              <Picker.Item label="Last 30 Days" value="30days" />
            </Picker>
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={{flex: 1}}>
        <View style={{paddingBottom: 100}}>
          {filteredTransactions.length === 0 ? (
            <View style={s.emptyTransactions}>
              <Receipt color="#64748b" size={50} />
              <Text style={s.emptyText}>No transactions yet</Text>
              <Text style={s.emptySubtext}>Go to Home and tap the + button to add your first transaction</Text>
            </View>
          ) : (
            filteredTransactions.map((trans) => (
              <View key={trans.id} style={s.transactionItem}>
                <View style={{flexDirection:'row', alignItems:'center', flex:1}}>
                  <View style={[
                    s.transactionIcon, 
                    {
                      backgroundColor: trans.type === 'income' 
                        ? 'rgba(6,182,212,0.15)' 
                        : 'rgba(236,72,153,0.15)'
                    }
                  ]}>
                    <Text style={{fontSize:20}}>
                      {CATEGORIES.find(c => c.name === trans.category)?.icon || '💰'}
                    </Text>
                  </View>
                  <View style={{flex:1, marginRight: 8}}>
                    <Text style={s.transactionNote} numberOfLines={1}>{trans.note}</Text>
                    <View style={{flexDirection:'row', alignItems:'center', gap:8, flexWrap: 'wrap'}}>
                      <Text style={s.transactionCategory}>{trans.category}</Text>
                      {trans.recurring !== 'none' && (
                        <View style={s.recurringBadge}>
                          <Repeat color="#8B5CF6" size={10} />
                          <Text style={s.recurringText}>{trans.recurring}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={s.transactionDate}>
                      {new Date(trans.date).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                <View style={{alignItems:'flex-end'}}>
                  <Text style={[
                    s.transactionAmount, 
                    {color: trans.type === 'income' ? '#06b6d4' : '#ec4899'}
                  ]} numberOfLines={1}>
                    {trans.type === 'income' ? '+' : '-'}${trans.amount.toFixed(2)}
                  </Text>
                  <TouchableOpacity 
                    onPress={() => deleteTransaction(trans.id)} 
                    style={s.deleteBtn}
                  >
                    <Trash2 color="#EF4444" size={16} />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
  },
  subtitle: {
    color: '#94a3b8',
    marginTop: 4,
  },
  filterSection: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  pickerWrapper: {
    backgroundColor: '#020617',
    borderRadius: 14,
    flex: 1,
  },
  picker: {
    color: '#fff',
  },
  transactionItem: {
    backgroundColor: '#020617',
    padding: 14,
    borderRadius: 18,
    marginHorizontal: 20,
    marginBottom: 12,
    flexDirection: 'row',
  },
  transactionIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionNote: {
    color: '#fff',
    fontWeight: '700',
  },
  transactionCategory: {
    color: '#94a3b8',
    fontSize: 12,
  },
  transactionDate: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '800',
  },
  deleteBtn: {
    marginTop: 6,
  },
  recurringBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(139,92,246,0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 4,
  },
  recurringText: {
    fontSize: 10,
    color: '#8B5CF6',
  },
  emptyTransactions: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  emptySubtext: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});