import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ArrowDownLeft, ArrowUpRight, CircleDollarSign, Pencil, Plus } from 'lucide-react-native';
import type { Api } from '../../services/api';
import { demoHistory } from '../../services/demoService';
import { amountStyle, colors, grow, style } from '../../theme';
import type { Editor } from '../../types/editor';
import type { Entry, Holding, Investment, Period } from '../../types/finance';
import { formatDay, formatMonth } from '../../utils/date';
import { errorMessage } from '../../utils/errors';
import { label } from '../../utils/labels';
import { paise } from '../../utils/money';
import { BadgeIcon, Button, Chips, Empty, Loading, Notice, Pill, Section, Sheet } from '../ui';

export function InvestmentDetails({ holding, api, period, onClose, open }: { holding: Holding; api: Api | null; period: Period; onClose: () => void; open: (editor: Editor) => void }) {
  const [monthly, setMonthly] = useState(false);
  const [data, setData] = useState<{ investment: Investment; rows: Entry[]; monthly: boolean }>();
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const { month, year } = period;
  useEffect(() => {
    if (!api) return;
    let alive = true;
    void Promise.all([api.investment(holding._id), api.history(holding._id, monthly ? { month, year } : undefined)]).then(([investment, rows]) => {
      if (alive) setData({ investment, rows, monthly });
    }, cause => { if (alive) setError(errorMessage(cause)); });
    return () => { alive = false; };
  }, [api, holding._id, monthly, month, year, reload]);
  const investment = data?.investment ?? holding;
  const rows = api ? data?.monthly === monthly ? data.rows : undefined : demoHistory(holding._id, monthly ? period : undefined);
  return <Sheet title={investment.name} onClose={onClose}>
    <View style={style.row}><Pill>{label(investment.type)}</Pill><Pill bg={colors.mint} color={colors.green}>{label(investment.status)}</Pill></View>
    <View style={[style.card, page.item]}>
      {!!investment.provider && <Text style={style.caption}>{investment.provider}</Text>}
      <Text style={style.h3}>Net contributions · {paise(holding.netContributions)}</Text>
      {investment.currentValueInPaise !== undefined && <Text style={style.caption}>Recorded value · {paise(investment.currentValueInPaise)}{investment.valuationDate && ` · ${formatDay(investment.valuationDate)}`}</Text>}
      {investment.recurringAmountInPaise > 0 && <Text style={style.caption}>{paise(investment.recurringAmountInPaise)} · {label(investment.frequency)}</Text>}
      {!!investment.notes && <Text style={style.caption}>{investment.notes}</Text>}
    </View>
    <View style={style.row}><Button label="Edit account" compact variant="secondary" icon={Pencil} onPress={() => open({ kind: 'investment', record: investment })} /><Button label="Record activity" compact icon={Plus} onPress={() => open({ kind: 'investment-entry', id: investment._id, name: investment.name, status: investment.status })} /></View>
    <Section title="Investment history">
      <Chips selected={monthly ? 'month' : 'all'} items={[{ label: 'All time', value: 'all' }, { label: formatMonth(period), value: 'month' }]} onSelect={value => { setError(''); setMonthly(value === 'month'); }} />
      {error ? <Notice text={error} retry={() => { setError(''); setReload(value => value + 1); }} /> : !rows ? <Loading /> : !rows.length ? <Empty title="No investment activity" icon={CircleDollarSign} /> : rows.map(row => {
        const added = row.type === 'contribution';
        return <View key={row._id} style={[style.card, style.row]}>
          <BadgeIcon icon={added ? ArrowDownLeft : ArrowUpRight} size={36} bg={added ? colors.mint : colors.peach} color={added ? colors.green : colors.red} />
          <View style={grow}><Text style={style.h3}>{row.description || label(row.type)}</Text><Text style={style.caption}>{formatDay(row.date)} · {label(row.type)}</Text></View>
          <Text style={amountStyle}>{added ? '+' : '−'}{paise(row.amountInPaise)}</Text>
        </View>;
      })}
      {rows?.length === 100 && <Text style={style.caption}>Showing the 100 most recent entries.</Text>}
    </Section>
  </Sheet>;
}

const page = StyleSheet.create({ item: { gap: 10 } });
