import { useRef, useState } from 'react';

export function useEventsState() {
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventType, setEventType] = useState('event');
  const [eventDescription, setEventDescription] = useState('');
  const [eventStartsAt, setEventStartsAt] = useState(new Date(Date.now() + 3600000).toISOString().slice(0,16));
  const [eventVenue, setEventVenue] = useState('');
  const [eventCoverUrl, setEventCoverUrl] = useState('');
  const [eventSearch, setEventSearch] = useState('');
  const [eventScope, setEventScope] = useState('Todos');
  const [eventBusy, setEventBusy] = useState(false);
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  return {
    events,
    setEvents,
    eventsLoading,
    setEventsLoading,
    eventTitle,
    setEventTitle,
    eventType,
    setEventType,
    eventDescription,
    setEventDescription,
    eventStartsAt,
    setEventStartsAt,
    eventVenue,
    setEventVenue,
    eventCoverUrl,
    setEventCoverUrl,
    eventSearch,
    setEventSearch,
    eventScope,
    setEventScope,
    eventBusy,
    setEventBusy,
    showCreateEvent,
    setShowCreateEvent
  };
}
