import type { AppointmentView } from '@pulso/contracts';
import { downloadFile } from '@/lib/csv';
import { toIsoDate } from '@/lib/format';

/**
 * Arquivo de calendário (.ics) do agendamento, para salvar na agenda do celular ou do
 * computador. Os avisos são visuais (na véspera e 2 horas antes): servem a quem não escuta
 * ligações nem toques e não dependem de o app estar aberto.
 */
export function appointmentCalendar(appointment: AppointmentView, now = new Date()): string {
  const { unit } = appointment;
  const location = `${unit.name}, ${unit.address} · ${unit.district}, ${unit.city}`;
  const description = [
    `Código do agendamento: ${appointment.code}.`,
    'Leve um documento oficial com foto.',
    'Detalhes e orientações de preparo no SangueConecta.',
  ].join('\n');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SangueConecta//Agendamento//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${appointment.id}@sangueconecta`,
    `DTSTAMP:${utc(now.toISOString())}`,
    `DTSTART:${utc(appointment.startsAt)}`,
    `DTEND:${utc(appointment.endsAt)}`,
    `SUMMARY:${text('Doação de sangue (SangueConecta)')}`,
    `LOCATION:${text(location)}`,
    `DESCRIPTION:${text(description)}`,
    ...alarm('-P1D', 'Amanhã: doação de sangue'),
    ...alarm('-PT2H', 'Daqui a 2 horas: doação de sangue'),
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `${lines.map(fold).join('\r\n')}\r\n`;
}

export function downloadAppointmentCalendar(appointment: AppointmentView): void {
  downloadFile(
    `sangueconecta-agendamento-${toIsoDate(appointment.startsAt)}.ics`,
    appointmentCalendar(appointment),
    'text/calendar;charset=utf-8',
  );
}

function alarm(trigger: string, message: string): string[] {
  return [
    'BEGIN:VALARM',
    `TRIGGER:${trigger}`,
    'ACTION:DISPLAY',
    `DESCRIPTION:${text(message)}`,
    'END:VALARM',
  ];
}

/** 2026-11-30T11:00:00.000Z → 20261130T110000Z */
function utc(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

/** Texto do iCalendar (RFC 5545): escapa barra, ponto e vírgula, vírgula e quebras de linha. */
function text(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/** Linhas com mais de 75 bytes continuam na seguinte, começando com espaço (RFC 5545). */
function fold(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = '';
  for (const char of line) {
    const limit = parts.length === 0 ? 75 : 74;
    if (encoder.encode(current + char).length > limit) {
      parts.push(current);
      current = char;
    } else {
      current += char;
    }
  }
  parts.push(current);
  return parts.join('\r\n ');
}
