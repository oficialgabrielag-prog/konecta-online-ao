import { useRef, useState } from 'react';

export function useAdminState() {
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushDeviceToken, setPushDeviceToken] = useState(null);
  const [pushStatus, setPushStatus] = useState('Notificações push ainda não ativadas neste dispositivo.');
  const [isAdmin, setIsAdmin] = useState(false);
  const [moderationItems, setModerationItems] = useState([]);
  const [moderationLoading, setModerationLoading] = useState(false);
  const [moderationBusy, setModerationBusy] = useState(false);
  const [moderationReason, setModerationReason] = useState('');
  const [adminSection, setAdminSection] = useState('moderation');
  const [adminSubscriptionRequests, setAdminSubscriptionRequests] = useState([]);
  const [adminSubscriptionsLoading, setAdminSubscriptionsLoading] = useState(false);
  const [subscriptionDecisionBusy, setSubscriptionDecisionBusy] = useState(false);
  return {
    notifications,
    setNotifications,
    notificationsLoading,
    setNotificationsLoading,
    pushBusy,
    setPushBusy,
    pushDeviceToken,
    setPushDeviceToken,
    pushStatus,
    setPushStatus,
    isAdmin,
    setIsAdmin,
    moderationItems,
    setModerationItems,
    moderationLoading,
    setModerationLoading,
    moderationBusy,
    setModerationBusy,
    moderationReason,
    setModerationReason,
    adminSection,
    setAdminSection,
    adminSubscriptionRequests,
    setAdminSubscriptionRequests,
    adminSubscriptionsLoading,
    setAdminSubscriptionsLoading,
    subscriptionDecisionBusy,
    setSubscriptionDecisionBusy
  };
}
