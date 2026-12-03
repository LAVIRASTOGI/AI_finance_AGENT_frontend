/**
 * PlanPage — monthly budgets + savings goals.
 * Progress bars show % used (budgets) or % complete (goals).
 */
import { Text, View } from 'react-native';
import { Pencil, Plus, Target, Wallet } from 'lucide-react-native';
import { ActionLink, BadgeIcon, Button, Empty, ListRow, Loading, Notice, Pill, Progress, Section, Stack } from '../components/ui';
import { colors, grow, space, style } from '../theme';
import type { FinancePageActions } from '../types/editor';
import type { Budget, Goal, Holding } from '../types/finance';
import { formatDay } from '../utils/date';
import { label } from '../utils/labels';
import { money } from '../utils/money';

export function PlanPage({ budgets, goals, investments, open, errors, refresh }: FinancePageActions & { budgets?: Budget[]; goals?: Goal[]; investments?: Holding[] }) {
  return (
    <Stack gap={space.lg}>
      <Section title="Monthly budgets" action={<ActionLink onPress={() => open({ kind: 'budget' })}>Set budget</ActionLink>}>
        {errors.budgets ? <Notice text={errors.budgets} retry={refresh} /> : !budgets ? <Loading /> : !budgets.length ? (
          <Empty title="No budgets this month" detail="Set an overall limit or choose an expense category." icon={Wallet} />
        ) : (
          <Stack>
            {budgets.map(row => (
              <ListRow key={row._id} onPress={() => open({ kind: 'budget', record: row })} style={{ alignItems: 'stretch', flexDirection: 'column', gap: space.sm }}>
                <View style={style.between}>
                  <View style={[style.row, grow]}>
                    <BadgeIcon icon={Wallet} size={36} />
                    <Text style={[style.h3, grow]}>{label(row.category)}</Text>
                  </View>
                  <Pill bg={row.exceeded ? colors.peach : colors.mint} color={row.exceeded ? colors.red : colors.green}>{Math.round(row.usedPercentage)}% used</Pill>
                </View>
                <Progress value={row.usedPercentage} tint={row.exceeded ? colors.red : colors.primary} label={`${label(row.category)} budget used`} />
                <View style={style.between}>
                  <Text style={style.caption}>{money(row.spent)} of {money(row.limit)}</Text>
                  <Text style={[style.caption, { textAlign: 'right' }]}>{money(Math.abs(row.remaining))} {row.exceeded ? 'over' : 'left'}</Text>
                </View>
              </ListRow>
            ))}
          </Stack>
        )}
      </Section>

      <Section title="Savings goals" action={<ActionLink onPress={() => open({ kind: 'goal' })}>New goal</ActionLink>}>
        {errors.goals ? <Notice text={errors.goals} retry={refresh} /> : !goals ? <Loading /> : !goals.length ? (
          <Empty title="No savings goals yet" detail="Link a goal to an investment to track your progress." icon={Target} />
        ) : (
          <Stack>
            {goals.map(row => {
              const investment = investments?.find(item => item._id === row.investmentId);
              return (
                <Stack key={row._id} gap={space.sm} style={style.card}>
                  <View style={style.between}>
                    <View style={[style.row, grow]}>
                      <BadgeIcon icon={Target} size={37} bg={colors.mint} color={colors.green} />
                      <View style={grow}>
                        <Text style={style.h3}>{row.name}</Text>
                        {investment && <Text style={style.caption}>{investment.name}</Text>}
                      </View>
                    </View>
                    <Pill>{row.targetReached ? 'Target reached' : label(row.status)}</Pill>
                  </View>
                  {!!row.description && <Text style={style.caption}>{row.description}</Text>}
                  <Progress value={row.progressPercentage} tint={colors.green} label={`${row.name} progress`} />
                  <View style={style.between}>
                    <Text style={style.caption}>{money(row.savedAmount)} of {money(row.targetAmount)}</Text>
                    <Text style={style.caption}>{Math.round(row.progressPercentage)}%</Text>
                  </View>
                  {row.targetDate && <Text style={style.caption}>Target date · {formatDay(row.targetDate)}, {new Date(row.targetDate).getUTCFullYear()}</Text>}
                  <View style={style.row}>
                    <Button label="Edit" icon={Pencil} compact variant="secondary" onPress={() => open({ kind: 'goal', record: row })} />
                    {row.status === 'active' && investment?.status === 'active' && (
                      <Button label="Record contribution" icon={Plus} compact onPress={() => open({ kind: 'goal-entry', id: row._id, name: row.name })} />
                    )}
                  </View>
                </Stack>
              );
            })}
          </Stack>
        )}
      </Section>
    </Stack>
  );
}
