// Utility functions for getting user location
export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Trình duyệt không hỗ trợ định vị'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
      },
      (error) => {
        let errorMessage = 'Không thể lấy vị trí hiện tại';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Người dùng từ chối cấp quyền định vị';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Thông tin vị trí không khả dụng';
            break;
          case error.TIMEOUT:
            errorMessage = 'Yêu cầu định vị đã hết thời gian';
            break;
        }
        
        reject(new Error(errorMessage));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  });
};

export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  
  return distance;
};

export const getAddressFromCoordinates = async (latitude, longitude) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
    );
    
    if (!response.ok) {
      throw new Error('Không thể lấy địa chỉ từ tọa độ');
    }
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error);
    }
    
    const address = data.address;
    let formattedAddress = '';
    
    if (address.road) formattedAddress += address.road + ', ';
    if (address.suburb) formattedAddress += address.suburb + ', ';
    if (address.city) formattedAddress += address.city + ', ';
    if (address.state) formattedAddress += address.state;
    
    return {
      formattedAddress: formattedAddress || 'Không xác định được địa chỉ',
      fullAddress: data.display_name,
      components: address
    };
  } catch (error) {
    console.error('Error getting address from coordinates:', error);
    throw error;
  }
};

export const isLocationWithinDeliveryRange = (userLat, userLng, restaurantLat, restaurantLng, maxDistanceKm = 10) => {
  const distance = calculateDistance(userLat, userLng, restaurantLat, restaurantLng);
  return distance <= maxDistanceKm;
};

// Default restaurant location (can be configured)
export const DEFAULT_RESTAURANT_LOCATION = {
  latitude: 10.7769, // Ho Chi Minh City coordinates
  longitude: 106.7009
};

// Common locations in Ho Chi Minh City
export const COMMON_LOCATIONS = [
  {
    name: 'Quận 1',
    latitude: 10.7757,
    longitude: 106.7009
  },
  {
    name: 'Quận 3',
    latitude: 10.7820,
    longitude: 106.6830
  },
  {
    name: 'Quận 10',
    latitude: 10.7820,
    longitude: 106.6670
  },
  {
    name: 'Quận Bình Thạnh',
    latitude: 10.8022,
    longitude: 106.7140
  },
  {
    name: 'Quận Phú Nhuận',
    latitude: 10.7992,
    longitude: 106.6750
  }
];

export const getNearestLocation = (userLat, userLng) => {
  let nearestLocation = null;
  let minDistance = Infinity;

  COMMON_LOCATIONS.forEach(location => {
    const distance = calculateDistance(userLat, userLng, location.latitude, location.longitude);
    if (distance < minDistance) {
      minDistance = distance;
      nearestLocation = location;
    }
  });

  return {
    ...nearestLocation,
    distance: minDistance
  };
};