import { useRef, useState } from 'react';

export function useOrganizationsState() {
  const [organizations, setOrganizations] = useState([]);
  const [organizationsLoading, setOrganizationsLoading] = useState(false);
  const [organizationName, setOrganizationName] = useState('');
  const [organizationCategory, setOrganizationCategory] = useState('church');
  const [organizationSubcategory, setOrganizationSubcategory] = useState('');
  const [organizationDescription, setOrganizationDescription] = useState('');
  const [organizationMission, setOrganizationMission] = useState('');
  const [organizationWebsite, setOrganizationWebsite] = useState('');
  const [organizationEmail, setOrganizationEmail] = useState('');
  const [organizationPhone, setOrganizationPhone] = useState('');
  const [organizationAddress, setOrganizationAddress] = useState('');
  const [organizationMunicipality, setOrganizationMunicipality] = useState('');
  const [organizationLogoUrl, setOrganizationLogoUrl] = useState('');
  const [organizationCoverUrl, setOrganizationCoverUrl] = useState('');
  const [organizationMediaBusy, setOrganizationMediaBusy] = useState(false);
  const [organizationProvince, setOrganizationProvince] = useState('Cunene');
  const [organizationBusy, setOrganizationBusy] = useState(false);
  const [organizationCategoryFilter, setOrganizationCategoryFilter] = useState('Todas');
  const [organizationProvinceFilter, setOrganizationProvinceFilter] = useState('Todas as Províncias');
  const [organizationSearch, setOrganizationSearch] = useState('');
  const [organizationMineOnly, setOrganizationMineOnly] = useState(false);
  const [organizationVerifiedOnly, setOrganizationVerifiedOnly] = useState(false);
  return {
    organizations,
    setOrganizations,
    organizationsLoading,
    setOrganizationsLoading,
    organizationName,
    setOrganizationName,
    organizationCategory,
    setOrganizationCategory,
    organizationSubcategory,
    setOrganizationSubcategory,
    organizationDescription,
    setOrganizationDescription,
    organizationMission,
    setOrganizationMission,
    organizationWebsite,
    setOrganizationWebsite,
    organizationEmail,
    setOrganizationEmail,
    organizationPhone,
    setOrganizationPhone,
    organizationAddress,
    setOrganizationAddress,
    organizationMunicipality,
    setOrganizationMunicipality,
    organizationLogoUrl,
    setOrganizationLogoUrl,
    organizationCoverUrl,
    setOrganizationCoverUrl,
    organizationMediaBusy,
    setOrganizationMediaBusy,
    organizationProvince,
    setOrganizationProvince,
    organizationBusy,
    setOrganizationBusy,
    organizationCategoryFilter,
    setOrganizationCategoryFilter,
    organizationProvinceFilter,
    setOrganizationProvinceFilter,
    organizationSearch,
    setOrganizationSearch,
    organizationMineOnly,
    setOrganizationMineOnly,
    organizationVerifiedOnly,
    setOrganizationVerifiedOnly
  };
}
