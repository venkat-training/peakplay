import { Announcement } from '@/lib/supabase'
import { format } from 'date-fns'

interface AnnouncementCardProps {
  announcement: Announcement
  index: number
}

const typeConfig = {
  warning: {
    cls:        'ann-warning',
    iconBg:     'bg-amber-100',
    icon:       '⛈️',
    badgeCls:   'bg-amber-100 text-amber-700 border-amber-200',
    badgeText:  'Alert',
    titleColor: 'text-amber-900',
    bodyColor:  'text-amber-800',
    timeColor:  'text-amber-600',
  },
  success: {
    cls:        'ann-success',
    iconBg:     'bg-green-100',
    icon:       '🎉',
    badgeCls:   'bg-green-100 text-green-700 border-green-200',
    badgeText:  'News',
    titleColor: 'text-green-900',
    bodyColor:  'text-green-800',
    timeColor:  'text-green-600',
  },
  info: {
    cls:        'ann-info',
    iconBg:     'bg-blue-100',
    icon:       '📢',
    badgeCls:   'bg-blue-100 text-blue-700 border-blue-200',
    badgeText:  'Info',
    titleColor: 'text-blue-900',
    bodyColor:  'text-blue-800',
    timeColor:  'text-blue-500',
  },
}

export default function AnnouncementCard({ announcement, index }: AnnouncementCardProps) {
  const cfg = typeConfig[announcement.type] || typeConfig.info

  return (
    <div
      className={`rounded-2xl p-4 border animate-slide-up stagger-${Math.min(index + 1, 5)} ${cfg.cls}`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-9 h-9 rounded-xl ${cfg.iconBg} flex items-center justify-center shrink-0 text-lg`}>
          {cfg.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h4 className={`font-bold text-sm leading-tight ${cfg.titleColor}`}>{announcement.title}</h4>
            <span className={`badge border shrink-0 ${cfg.badgeCls}`}>{cfg.badgeText}</span>
          </div>
          <p className={`text-sm leading-relaxed ${cfg.bodyColor}`}>{announcement.body}</p>
          <p className={`text-xs mt-2 font-medium ${cfg.timeColor}`}>
            {format(new Date(announcement.created_at), 'd MMM · h:mm a')}
          </p>
        </div>
      </div>
    </div>
  )
}
