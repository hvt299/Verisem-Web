import type { MouseEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Notification, NotificationReadStatus } from '@/types';

/** The page a notification points to: an internal path only, or null when it has none. */
export function notificationPath(n: Notification): string | null {
    return n.action_url && /^\/(?![/\\])/.test(n.action_url) ? n.action_url : null;
}

/** Click handler for a notification row: marks it as read and opens its page. Clicks on the
 *  buttons inside the row keep their own action. Returns true when a page is being opened. */
export function useOpenNotification(markAsRead: (id: string) => void) {
    const router = useRouter();
    return (n: Notification) => (e: MouseEvent<HTMLElement>): boolean => {
        const target = e.target as HTMLElement;
        const path = notificationPath(n);
        if (!path || target.closest('button')) return false;
        if (n.status === NotificationReadStatus.UNREAD) markAsRead(n.id);
        if (!target.closest('a')) router.push(path); // the title is a link and navigates by itself
        return true;
    };
}
