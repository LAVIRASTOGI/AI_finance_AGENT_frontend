import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Pencil } from 'lucide-react-native';
import type { Api } from '../../services/api';
import { amountStyle, style } from '../../theme';
import type { Transaction } from '../../types/finance';
import { dateInput } from '../../utils/date';
import { errorMessage } from '../../utils/errors';
import { label } from '../../utils/labels';
import { paise } from '../../utils/money';
import { Button, Notice, Pill, Sheet } from '../ui';

export function TransactionDetails({ initial, api, onClose, onEdit }: { initial: Transaction; api: Api | null; onClose: () => void; onEdit: (record: Transaction) => void }) {
  const [row, setRow] = useState(initial);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!api) return;
    let active = true;
    void api.transaction(initial._id).then(value => { if (active) setRow(value); }, cause => { if (active) setError(errorMessage(cause)); });
    return () => { active = false; };
  }, [api, initial._id]);
  return <Sheet title="Transaction details" onClose={onClose}>
    <View style={[style.card, { gap: 7 }]}><Pill>{label(row.type)}</Pill><Text style={[amountStyle, { fontSize: 32 }]}>{row.type === 'income' ? '+' : '−'}{paise(row.amountInPaise)}</Text><Text style={style.h3}>{row.description}</Text></View>
    <View style={{ gap: 8 }}>{[['Category', label(row.category)], ['Date', dateInput(row.date)], ['Payment method', label(row.paymentMethod)], ['Recorded via', label(row.source)]].map(([key, value]) => <View key={key} style={style.between}><Text style={style.caption}>{key}</Text><Text style={style.h3}>{value}</Text></View>)}</View>
    {error && <Notice text={error} />}
    <Button label="Edit transaction" icon={Pencil} onPress={() => onEdit(row)} disabled={!!error} />
  </Sheet>;
}
