// app/(tabs)/analytics.tsx
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  StyleSheet, 
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { G, Path, Rect, Circle as SvgCircle, Text as SvgText } from 'react-native-svg';
import { 
  Circle, 
  BarChart3, 
  Activity, 
  Zap
} from 'lucide-react-native';

const CATEGORIES = [
  { name: 'Food', icon: '🍔', color: '#8B5CF6' },
  { name: 'Transport', icon: '🚗', color: '#EC4899' },
  { name: 'Shopping', icon: '🛍️', color: '#22D3EE' },
  { name: 'Bills', icon: '💡', color: '#F59E0B' },
  { name: 'Entertainment', icon: '🎮', color: '#10B981' },
  { name: 'Health', icon: '💊', color: '#EF4444' },
];

export default function AnalyticsTab() {
  const [transactions, setTransactions] = useState([]);
  const [chartType, setChartType] = useState<'pie' | 'bar' | 'line'>('pie');

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await AsyncStorage.getItem('finova_data');
        if (result) {
          const data = JSON.parse(result);
          setTransactions(data.transactions || []);
        }
      } catch (e) {
        console.log('No saved data');
      }
    };
    loadData();
  }, []);

  const categoryData = CATEGORIES.map(cat => {
    const total = transactions
      .filter(t => t.type === 'expense' && t.category === cat.name)
      .reduce((sum, t) => sum + t.amount, 0);
    return { ...cat, value: total };
  }).filter(c => c.value > 0);

  const renderPieChart = () => {
    if (categoryData.length === 0) return null;
    const total = categoryData.reduce((sum, c) => sum + c.value, 0);
    let currentAngle = -90;
    const radius = 90;
    const cx = 100;
    const cy = 100;
    
    return (
      <Svg width={200} height={200} viewBox="0 0 200 200">
        {categoryData.map((cat, i) => {
          const percentage = cat.value / total;
          const angle = percentage * 360;
          const startAngle = currentAngle;
          const endAngle = currentAngle + angle;
          
          const startRad = (startAngle * Math.PI) / 180;
          const endRad = (endAngle * Math.PI) / 180;
          
          const x1 = cx + radius * Math.cos(startRad);
          const y1 = cy + radius * Math.sin(startRad);
          const x2 = cx + radius * Math.cos(endRad);
          const y2 = cy + radius * Math.sin(endRad);
          
          const largeArc = angle > 180 ? 1 : 0;
          const path = `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
          
          const midAngle = (startAngle + endAngle) / 2;
          const midRad = (midAngle * Math.PI) / 180;
          const labelX = cx + 60 * Math.cos(midRad);
          const labelY = cy + 60 * Math.sin(midRad);
          
          currentAngle = endAngle;
          
          return (
            <G key={i}>
              <Path d={path} fill={cat.color} opacity={0.85} />
              <SvgText 
                x={labelX} 
                y={labelY} 
                fill="white" 
                fontSize="11" 
                fontWeight="600" 
                textAnchor="middle"
                alignmentBaseline="middle"
              >
                ${cat.value.toFixed(0)}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    );
  };

  const renderBarChart = () => {
    if (categoryData.length === 0) return null;
    const maxValue = Math.max(...categoryData.map(c => c.value));
    const barWidth = 40;
    const chartHeight = 160;
    const spacing = 20;
    const paddingTop = 30;
    const paddingBottom = 40;
    
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Svg 
          width={categoryData.length * (barWidth + spacing) + 20} 
          height={chartHeight + paddingTop + paddingBottom}
        >
          {categoryData.map((cat, i) => {
            const barHeight = maxValue > 0 ? (cat.value / maxValue) * chartHeight : 0;
            const x = i * (barWidth + spacing) + 10;
            const y = paddingTop + (chartHeight - barHeight);
            
            return (
              <G key={i}>
                <Rect 
                  x={x} 
                  y={y} 
                  width={barWidth} 
                  height={barHeight} 
                  fill={cat.color} 
                  rx={6} 
                  opacity={0.85} 
                />
                <SvgText 
                  x={x + barWidth/2} 
                  y={y - 8} 
                  fontSize="11" 
                  fontWeight="600" 
                  fill="white" 
                  textAnchor="middle"
                >
                  ${cat.value.toFixed(0)}
                </SvgText>
                <SvgText 
                  x={x + barWidth/2} 
                  y={paddingTop + chartHeight + 20} 
                  fontSize="10" 
                  fill="#94a3b8" 
                  textAnchor="middle"
                >
                  {cat.name.length > 8 ? cat.name.substring(0, 7) + '.' : cat.name}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      </ScrollView>
    );
  };

  const renderLineChart = () => {
    if (categoryData.length === 0) return null;
    const maxValue = Math.max(...categoryData.map(c => c.value));
    const chartHeight = 160;
    const minWidth = 300;
    const chartWidth = Math.max(minWidth, categoryData.length * 80);
    const paddingTop = 30;
    const paddingBottom = 40;
    const paddingLeft = 10;
    const paddingRight = 10;
    
    const availableWidth = chartWidth - paddingLeft - paddingRight;
    const pointSpacing = categoryData.length > 1 ? availableWidth / (categoryData.length - 1) : 0;
    
    let pathData = '';
    const points: any[] = [];
    
    categoryData.forEach((cat, i) => {
      const x = paddingLeft + (i * pointSpacing);
      const y = maxValue > 0 
        ? paddingTop + (chartHeight - (cat.value / maxValue) * chartHeight) 
        : paddingTop + chartHeight;
      points.push({ x, y, cat });
      pathData += `${i === 0 ? 'M' : 'L'} ${x} ${y} `;
    });
    
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Svg width={chartWidth} height={chartHeight + paddingTop + paddingBottom}>
          <Path 
            d={pathData} 
            fill="none" 
            stroke="#EC4899" 
            strokeWidth={3} 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
          {points.map((point, i) => (
            <G key={i}>
              <SvgCircle cx={point.x} cy={point.y} r={6} fill="#22D3EE" />
              <SvgText 
                x={point.x} 
                y={point.y - 12} 
                fontSize="11" 
                fontWeight="600" 
                fill="white" 
                textAnchor="middle"
              >
                ${point.cat.value.toFixed(0)}
              </SvgText>
              <SvgText 
                x={point.x} 
                y={paddingTop + chartHeight + 20} 
                fontSize="10" 
                fill="#94a3b8" 
                textAnchor="middle"
              >
                {point.cat.name.length > 8 ? point.cat.name.substring(0, 7) + '.' : point.cat.name}
              </SvgText>
            </G>
          ))}
        </Svg>
      </ScrollView>
    );
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.title}>Analytics</Text>
        <Text style={s.subtitle}>Visualize your spending patterns</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{marginBottom:20, paddingHorizontal: 20}}>
          <View style={{
            flexDirection:'row', 
            justifyContent:'space-between', 
            marginBottom:12, 
            alignItems:'center'
          }}>
            <Text style={s.sectionTitle}>Chart Type</Text>
            <View style={{flexDirection:'row'}}>
              {[
                {type:'pie', icon:<Circle color="#fff" size={18}/>},
                {type:'bar', icon:<BarChart3 color="#fff" size={18}/>},
                {type:'line', icon:<Activity color="#fff" size={18}/>}
              ].map((b)=>
                <TouchableOpacity 
                  key={b.type} 
                  onPress={()=>setChartType(b.type as any)} 
                  style={[s.chartBtn, chartType===b.type && s.chartBtnActive]}
                >
                  {b.icon}
                </TouchableOpacity>
              )}
            </View>
          </View>
          <View style={s.chartContainer}>
            {chartType==='pie'&&renderPieChart()}
            {chartType==='bar'&&renderBarChart()}
            {chartType==='line'&&renderLineChart()}
            {categoryData.length===0 && (
              <View style={s.emptyChart}>
                <Zap color="#64748b" size={50}/>
                <Text style={s.emptyText}>No spending data yet</Text>
                <Text style={s.emptySubtext}>Add a transaction to see analytics</Text>
              </View>
            )}
          </View>
        </View>

        {categoryData.length > 0 && (
          <View style={s.legendSection}>
            <Text style={s.legendTitle}>Category Breakdown</Text>
            {categoryData.map((cat, i) => (
              <View key={i} style={s.legendItem}>
                <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
                  <View style={[s.legendColor, {backgroundColor: cat.color}]} />
                  <Text style={s.legendIcon}>{cat.icon}</Text>
                  <Text style={s.legendName}>{cat.name}</Text>
                </View>
                <Text style={s.legendValue}>${cat.value.toFixed(2)}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{height: 80}} />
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
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
  chartContainer: {
    backgroundColor: '#020617',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
  },
  chartBtn: {
    backgroundColor: '#1e293b',
    padding: 8,
    borderRadius: 10,
    marginLeft: 6,
  },
  chartBtnActive: {
    backgroundColor: '#8B5CF6',
  },
  emptyChart: {
    alignItems: 'center',
    paddingVertical: 30,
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
  },
  legendSection: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  legendTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#020617',
    padding: 12,
    borderRadius: 14,
    marginBottom: 8,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendIcon: {
    fontSize: 16,
    marginLeft: 8,
  },
  legendName: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  legendValue: {
    color: '#94a3b8',
    fontWeight: '700',
  },
});