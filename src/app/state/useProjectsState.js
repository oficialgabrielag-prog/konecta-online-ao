import { useRef, useState } from 'react';

export function useProjectsState() {
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [projectCategory, setProjectCategory] = useState('Tecnologia');
  const [projectSubcategory, setProjectSubcategory] = useState('');
  const [projectCoverUrl, setProjectCoverUrl] = useState('');
  const [projectApplicationMessage, setProjectApplicationMessage] = useState('');
  const [projectBusy, setProjectBusy] = useState(false);
  return {
    projects,
    setProjects,
    projectsLoading,
    setProjectsLoading,
    projectTitle,
    setProjectTitle,
    projectDescription,
    setProjectDescription,
    projectCategory,
    setProjectCategory,
    projectSubcategory,
    setProjectSubcategory,
    projectCoverUrl,
    setProjectCoverUrl,
    projectApplicationMessage,
    setProjectApplicationMessage,
    projectBusy,
    setProjectBusy
  };
}
