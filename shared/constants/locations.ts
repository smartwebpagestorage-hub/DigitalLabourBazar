/**
 * SMART KAAM - Launch Location Constants (Faridabad, Haryana & Delhi NCR)
 */

export interface CityLocation {
  state: string;
  district: string;
  city: string;
  centerCoordinates: {
    latitude: number;
    longitude: number;
  };
  sectors: string[];
  localities: string[];
  pinCodes: string[];
}

export const LAUNCH_CITY: CityLocation = {
  state: 'Haryana',
  district: 'Faridabad',
  city: 'Faridabad',
  centerCoordinates: {
    latitude: 28.4089,
    longitude: 77.3178
  },
  sectors: [
    'Sector 1', 'Sector 2', 'Sector 3', 'Sector 4', 'Sector 7', 'Sector 8', 'Sector 9',
    'Sector 10', 'Sector 11', 'Sector 14', 'Sector 15', 'Sector 15A', 'Sector 16', 'Sector 16A',
    'Sector 17', 'Sector 18', 'Sector 19', 'Sector 21A', 'Sector 21B', 'Sector 21C', 'Sector 21D',
    'Sector 22', 'Sector 23', 'Sector 24', 'Sector 25', 'Sector 28', 'Sector 29', 'Sector 30',
    'Sector 31', 'Sector 37', 'Sector 45', 'Sector 46', 'Sector 48', 'Sector 49',
    'Greater Faridabad (Sector 75 to 89)', 'Neharpar', 'Surajkund Area'
  ],
  localities: [
    'NIT 1', 'NIT 2', 'NIT 3', 'NIT 4', 'NIT 5',
    'Old Faridabad', 'Ballabgarh', 'Bata Chowk', 'Neelam Chowk', 'Badkhal Lake Area',
    'Sainik Colony', 'Greenfield Colony', 'Charmwood Village', 'Ashoka Enclave',
    'Mujesar', 'Dabua Colony', 'Jawahar Colony', 'Sanjay Colony', 'Tigaon', 'Chhainsa'
  ],
  pinCodes: [
    '121001', // Faridabad NIT
    '121002', // Old Faridabad
    '121003', // Industrial Area Faridabad
    '121004', // Ballabgarh
    '121005', // Faridabad Sector 22
    '121006', // Faridabad Sector 15 / 16
    '121007', // Faridabad Sector 21
    '121008', // Surajkund
    '121009', // Chhainsa
    '121101'  // Tigaon
  ]
};

export const DELHI_NCR_EXPANSION_CITIES = [
  { city: 'Gurugram', state: 'Haryana', pinPrefix: '122' },
  { city: 'Noida', state: 'Uttar Pradesh', pinPrefix: '201' },
  { city: 'Greater Noida', state: 'Uttar Pradesh', pinPrefix: '201' },
  { city: 'Ghaziabad', state: 'Uttar Pradesh', pinPrefix: '201' },
  { city: 'New Delhi', state: 'Delhi', pinPrefix: '110' },
  { city: 'Sonipat', state: 'Haryana', pinPrefix: '131' },
  { city: 'Panipat', state: 'Haryana', pinPrefix: '132' },
  { city: 'Rohtak', state: 'Haryana', pinPrefix: '124' }
];

