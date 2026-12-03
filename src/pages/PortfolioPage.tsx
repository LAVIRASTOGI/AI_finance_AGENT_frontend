/**
 * PortfolioPage — investment accounts + this month’s contribution activity.
 * Tap a ListRow to open InvestmentDetails sheet.
 */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { ChartNoAxesCombined, ChevronRight, Landmark } from 'lucide-react-native';
import { ActionLink, BadgeIcon, Chips, Empty, HeroPanel, ListRow, Loading, Notice, Panel, Section, Stack } from '../components/ui';
import { investmentTypes } from '../constants/finance';
import { amountStyle, colors, grow, style } from '../theme';
import type { FinancePageActions } from '../types/editor';
import type { Allocation, Holding } from '../types/finance';
import { label } from '../utils/labels';
import { money, paise } from '../utils/money';

export function PortfolioPage({ investments, allocation, errors, refresh, open, onHolding }: FinancePageActions & { investments?: Holding[]; allocation?: Allocation[]; onHolding: (holding: Holding) => void }) {
  const [type, setType] = useState('');
  const accounts = investments?.filter(item => !type || item.type === type);
  const net = investments?.reduce((sum, item) => sum + item.netContributions, 0);
  const deposited = allocation?.reduce((sum, item) => sum + item.contributions, 0);
  const withdrawn = allocation?.reduce((sum, item) => sum + item.withdrawals, 0);

  return (
    <Stack>
      <HeroPanel>
        <View style={style.row}>
          <ChartNoAxesCombined size={19} color="#DDD0EF" />
          <Text style={{ color: '#DDD0EF', fontWeight: '700' }}>Net contributions</Text>
        </View>
        <Text style={[amountStyle, { fontSize: 36, color: colors.surface }]}>{net === undefined ? '—' : paise(net)}</Text>
        <Text style={{ color: '#DDD0EF', fontSize: 13 }}>Across all investment accounts</Text>
      </HeroPanel>

      <Section title="Monthly investment activity">
        {errors.allocation ? <Notice text={errors.allocation} retry={refresh} /> : allocation ? (
          <Panel style={style.row}>
            <View style={grow}><Text style={style.caption}>Contributions</Text><Text style={amountStyle}>{money(deposited ?? 0)}</Text></View>
            <View style={grow}><Text style={style.caption}>Withdrawals</Text><Text style={amountStyle}>{money(withdrawn ?? 0)}</Text></View>
          </Panel>
        ) : <Loading />}
      </Section>

      <Section title="Investment accounts" action={<ActionLink onPress={() => open({ kind: 'investment' })}>Add investment</ActionLink>}>
        {errors.investments ? <Notice text={errors.investments} retry={refresh} /> : !accounts ? <Loading /> : (
          <Stack>
            {!!investments?.length && (
              <Chips
                selected={type}
                items={[{ label: 'All accounts', value: '' }, ...investmentTypes.filter(value => investments.some(row => row.type === value)).map(value => ({ label: label(value), value }))]}
                onSelect={setType}
              />
            )}
            {accounts.length ? accounts.map(account => (
              <ListRow key={account._id} onPress={() => onHolding(account)}>
                <BadgeIcon icon={Landmark} size={38} />
                <View style={grow}>
                  <Text style={style.h3}>{account.name}</Text>
                  <Text style={style.caption}>{label(account.type)} · {label(account.status)}</Text>
                </View>
                <Text style={[amountStyle, { flexShrink: 1 }]}>{paise(account.netContributions)}</Text>
                <ChevronRight size={17} color={colors.muted} />
              </ListRow>
            )) : (
              <Empty title={type ? 'No matching accounts' : 'No investment accounts'} detail="Add an account to track contributions and withdrawals." icon={Landmark} />
            )}
          </Stack>
        )}
      </Section>
    </Stack>
  );
}
