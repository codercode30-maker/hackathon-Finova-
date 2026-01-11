// app/(tabs)/index.tsx
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Modal, 
  Alert,
  Platform,
  ImageBackground
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  TrendingUp, 
  TrendingDown, 
  Receipt, 
  Settings, 
  DollarSign,
  Plus,
  X
} from 'lucide-react-native';
import { Picker } from '@react-native-picker/picker';

const CATEGORIES = [
  { name: 'Food', icon: '🍔', color: '#8B5CF6' },
  { name: 'Transport', icon: '🚗', color: '#EC4899' },
  { name: 'Shopping', icon: '🛍️', color: '#22D3EE' },
  { name: 'Bills', icon: '💡', color: '#F59E0B' },
  { name: 'Entertainment', icon: '🎮', color: '#10B981' },
  { name: 'Health', icon: '💊', color: '#EF4444' },
];

const RECURRING_OPTIONS = ['none', 'daily', 'weekly', 'monthly'];

export default function HomeTab() {
  const [balance, setBalance] = useState(0);
  const [budget, setBudget] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [savingsGoal, setSavingsGoal] = useState('');
  const [tempBudget, setTempBudget] = useState('');
  const [tempSavings, setTempSavings] = useState('');
  const [formData, setFormData] = useState({
    amount: '',
    note: '',
    category: 'Food',
    type: 'expense',
    recurring: 'none'
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await AsyncStorage.getItem('finova_data');
        if (result) {
          const data = JSON.parse(result);
          setBalance(data.balance || 0);
          setBudget(data.budget || '');
          setTransactions(data.transactions || []);
          setSavingsGoal(data.savingsGoal || '');
        }
      } catch (e) {
        console.log('No saved data');
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('finova_data', JSON.stringify({ 
      balance, 
      budget, 
      transactions, 
      savingsGoal 
    }));
  }, [balance, budget, transactions, savingsGoal]);

  const totalSpent = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const budgetPercent = budget ? Math.min((totalSpent / Number(budget)) * 100, 100) : 0;
  const savingsPercent = savingsGoal ? Math.min((balance / Number(savingsGoal)) * 100, 100) : 0;

  const handleAddTransaction = () => {
    const amount = parseFloat(formData.amount);
    if (!amount || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }

    const newTransaction = {
      id: Date.now().toString(),
      type: formData.type,
      amount,
      category: formData.category,
      note: formData.note || (formData.type === 'income' ? 'Income' : formData.category),
      date: new Date().toISOString(),
      recurring: formData.recurring
    };

    setTransactions([newTransaction, ...transactions]);
    setBalance(prev => formData.type === 'income' ? prev + amount : prev - amount);
    setFormData({ amount: '', note: '', category: 'Food', type: 'expense', recurring: 'none' });
    setShowAddModal(false);
  };

  const handleSaveSettings = () => {
    if (tempBudget) setBudget(tempBudget);
    if (tempSavings) setSavingsGoal(tempSavings);
    setShowSettingsModal(false);
    setTempBudget('');
    setTempSavings('');
  };

  return (
    <View style={s.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <View>
            <Text style={s.title}>Finova</Text>
            <Text style={s.subtitle}>Track. Analyze. Save. Repeat.</Text>
          </View>
          <TouchableOpacity 
            onPress={() => setShowSettingsModal(true)} 
            style={s.settingsBtn}
          >
            <Settings color="#fff" size={20} />
          </TouchableOpacity>
        </View>

        {/* CARD WITH BALANCE - FIXED LAYOUT */}
        <View style={s.cardSection}>
          <ImageBackground 
            source={require('../../assets/images/card.png')} 
            style={s.balanceCard}
            imageStyle={s.cardImage}
            resizeMode="cover"
          >
            <View style={s.cardOverlay} />
            
            <View style={s.cardContent}>
              <Text style={s.cardLabel}>Current Balance</Text>
              <Text style={s.balanceAmount}>${balance.toFixed(2)}</Text>
              
              <View style={s.cardStats}>
                <View style={s.statItem}>
                  <View style={s.statIconWrapper}>
                    <TrendingUp color="#10b981" size={12} />
                  </View>
                  <Text style={s.statLabel}>Income</Text>
                  <Text style={s.statValue}>${totalIncome.toFixed(0)}</Text>
                </View>
                
                <View style={s.statDivider} />
                
                <View style={s.statItem}>
                  <View style={s.statIconWrapper}>
                    <TrendingDown color="#ef4444" size={12} />
                  </View>
                  <Text style={s.statLabel}>Expenses</Text>
                  <Text style={s.statValue}>${totalSpent.toFixed(0)}</Text>
                </View>
              </View>
            </View>
          </ImageBackground>
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={{marginBottom:20}}
        >
          {[
            {
              title:'Transactions', 
              value:`${transactions.length}`, 
              color:'#10b981', 
              icon:<Receipt color="#10b981" size={20}/>
            }
          ].map((card,i)=>(
            <View key={i} style={s.card}>
              <View style={{flexDirection:'row', alignItems:'center', marginBottom:4}}>
                <View style={s.iconWrapper}>{card.icon}</View>
                <Text style={s.cardTitle}>{card.title}</Text>
              </View>
              <Text style={[s.cardValue,{color:card.color}]}>{card.value}</Text>
            </View>
          ))}
        </ScrollView>

        {(budget || savingsGoal) && (
          <View style={s.progressSection}>
            {budget && (
              <View style={s.progressCard}>
                <View style={{flexDirection:'row', justifyContent:'space-between', marginBottom:8}}>
                  <Text style={s.progressTitle}>Monthly Budget</Text>
                  <Text style={s.progressText}>${totalSpent.toFixed(0)} / ${budget}</Text>
                </View>
                <View style={s.progressBar}>
                  <View style={[
                    s.progressFill, 
                    {
                      width: `${budgetPercent}%`, 
                      backgroundColor: budgetPercent > 90 
                        ? '#EF4444' 
                        : budgetPercent > 70 
                        ? '#F59E0B' 
                        : '#10B981'
                    }
                  ]} />
                </View>
                <Text style={s.progressPercent}>{budgetPercent.toFixed(0)}% used</Text>
              </View>
            )}
            {savingsGoal && (
              <View style={s.progressCard}>
                <View style={{flexDirection:'row', justifyContent:'space-between', marginBottom:8}}>
                  <Text style={s.progressTitle}>Savings Goal</Text>
                  <Text style={s.progressText}>${balance.toFixed(0)} / ${savingsGoal}</Text>
                </View>
                <View style={s.progressBar}>
                  <View style={[
                    s.progressFill, 
                    {width: `${savingsPercent}%`, backgroundColor: '#8B5CF6'}
                  ]} />
                </View>
                <Text style={s.progressPercent}>{savingsPercent.toFixed(0)}% saved</Text>
              </View>
            )}
          </View>
        )}

        <View style={{height: 100}} />
      </ScrollView>

      {/* FAB for Add Transaction */}
      <TouchableOpacity 
        style={s.fab} 
        onPress={() => setShowAddModal(true)}
      >
        <Plus color="#fff" size={28} />
      </TouchableOpacity>

      {/* Add Transaction Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Add Transaction</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <X color="#94a3b8" size={24} />
              </TouchableOpacity>
            </View>

            <View style={{flexDirection:'row', gap:12, marginBottom:20}}>
              {['expense', 'income'].map(type => (
                <TouchableOpacity 
                  key={type} 
                  onPress={() => setFormData({...formData, type})} 
                  style={[s.typeBtn, formData.type === type && s.typeBtnActive]}
                >
                  {type === 'expense' 
                    ? <TrendingDown 
                        color={formData.type === type ? '#fff' : '#94a3b8'} 
                        size={20} 
                      /> 
                    : <TrendingUp 
                        color={formData.type === type ? '#fff' : '#94a3b8'} 
                        size={20} 
                      />
                  }
                  <Text style={[
                    s.typeBtnText, 
                    formData.type === type && s.typeBtnTextActive
                  ]}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Amount</Text>
              <View style={s.amountInputWrapper}>
                <DollarSign color="#94a3b8" size={20} />
                <TextInput 
                  style={s.amountInput} 
                  value={formData.amount} 
                  onChangeText={(text) => setFormData({...formData, amount: text})} 
                  placeholder="0.00" 
                  placeholderTextColor="#475569" 
                  keyboardType="decimal-pad" 
                />
              </View>
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Category</Text>
              <View style={s.pickerWrapper}>
                <Picker 
                  selectedValue={formData.category} 
                  onValueChange={(val) => setFormData({...formData, category: val})} 
                  style={s.picker} 
                  dropdownIconColor="#94a3b8"
                >
                  {CATEGORIES.map(cat => 
                    <Picker.Item 
                      key={cat.name} 
                      label={`${cat.icon} ${cat.name}`} 
                      value={cat.name} 
                    />
                  )}
                </Picker>
              </View>
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Note (Optional)</Text>
              <TextInput 
                style={s.input} 
                value={formData.note} 
                onChangeText={(text) => setFormData({...formData, note: text})} 
                placeholder="Add a note..." 
                placeholderTextColor="#475569" 
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Recurring</Text>
              <View style={s.pickerWrapper}>
                <Picker 
                  selectedValue={formData.recurring} 
                  onValueChange={(val) => setFormData({...formData, recurring: val})} 
                  style={s.picker} 
                  dropdownIconColor="#94a3b8"
                >
                  {RECURRING_OPTIONS.map(opt => 
                    <Picker.Item 
                      key={opt} 
                      label={opt.charAt(0).toUpperCase() + opt.slice(1)} 
                      value={opt} 
                    />
                  )}
                </Picker>
              </View>
            </View>

            <TouchableOpacity style={s.addButton} onPress={handleAddTransaction}>
              <Text style={s.addButtonText}>Add Transaction</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Settings Modal */}
      <Modal visible={showSettingsModal} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Settings</Text>
              <TouchableOpacity onPress={() => setShowSettingsModal(false)}>
                <X color="#94a3b8" size={24} />
              </TouchableOpacity>
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Monthly Budget</Text>
              <View style={s.amountInputWrapper}>
                <DollarSign color="#94a3b8" size={20} />
                <TextInput 
                  style={s.amountInput} 
                  value={tempBudget} 
                  onChangeText={setTempBudget} 
                  placeholder={budget || "Set your budget"} 
                  placeholderTextColor="#475569" 
                  keyboardType="decimal-pad" 
                />
              </View>
            </View>

            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Savings Goal</Text>
              <View style={s.amountInputWrapper}>
                <DollarSign color="#94a3b8" size={20} />
                <TextInput 
                  style={s.amountInput} 
                  value={tempSavings} 
                  onChangeText={setTempSavings} 
                  placeholder={savingsGoal || "Set your goal"}
                  placeholderTextColor="#475569"
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <TouchableOpacity style={s.addButton} onPress={handleSaveSettings}>
              <Text style={s.addButtonText}>Save Settings</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  settingsBtn: {
    backgroundColor: '#1e293b',
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  balanceCard: {
    width: '100%',
    height: 200,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cardImage: {
    borderRadius: 24,
  },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderRadius: 24,
  },
  cardContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  cardLabel: {
    color: '#e0e7ff',
    fontSize: 13,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  balanceAmount: {
    color: '#fff',
    fontSize: 38,
    fontWeight: '900',
    marginVertical: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  cardStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    width: '100%',
    maxWidth: 280,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 8,
  },
  statIconWrapper: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 10,
    padding: 6,
    marginBottom: 4,
  },
  statLabel: {
    color: '#e0e7ff',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  statValue: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  statDivider: {
    width: 1,
    height: 45,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 8,
  },
  card: {
    backgroundColor: '#020617',
    padding: 16,
    borderRadius: 18,
    marginLeft: 16,
    width: 180,
  },
  cardTitle: {
    color: '#94a3b8',
    fontSize: 13,
    marginLeft: 6,
  },
  cardValue: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 6,
  },
  iconWrapper: {
    backgroundColor: '#020617',
    padding: 6,
    borderRadius: 10,
  },
  progressSection: {
    paddingHorizontal: 20,
    gap: 14,
    marginBottom: 24,
  },
  progressCard: {
    backgroundColor: '#020617',
    padding: 16,
    borderRadius: 18,
  },
  progressTitle: {
    color: '#fff',
    fontWeight: '700',
  },
  progressText: {
    color: '#94a3b8',
    fontSize: 12,
  },
  progressBar: {
    height: 10,
    backgroundColor: '#1e293b',
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 10,
  },
  progressPercent: {
    marginTop: 6,
    fontSize: 12,
    color: '#94a3b8',
  },
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    backgroundColor: '#8B5CF6',
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2,6,23,0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#020617',
    padding: 20,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    color: '#94a3b8',
    fontSize: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#020617',
    borderRadius: 14,
    padding: 14,
    color: '#fff',
  },
  amountInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  amountInput: {
    flex: 1,
    color: '#fff',
    padding: 14,
    fontSize: 16,
  },
  pickerWrapper: {
    backgroundColor: '#020617',
    borderRadius: 14,
  },
  picker: {
    color: '#fff',
  },
  typeBtn: {
    flex: 1,
    backgroundColor: '#020617',
    padding: 14,
    borderRadius: 16,
    alignItems: 'center',
    gap: 6,
  },
  typeBtnActive: {
    backgroundColor: '#8B5CF6',
  },
  typeBtnText: {
    color: '#94a3b8',
    fontWeight: '700',
  },
  typeBtnTextActive: {
    color: '#fff',
  },
  addButton: {
    backgroundColor: '#8B5CF6',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
});