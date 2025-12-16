import api from './Api';

/**
 * Obtener reportes reales desde la API
 */
export async function getReports(): Promise<any[]> {
    try {
        const response = await api.get('/v1/reportes');
        return response.data.data;
    } catch (error) {
        console.error('Error obteniendo reportes:', error);
        return [];
    }
}

/**
 * Obtener focos de calor NASA FIRMS
 */
export async function getHotspots() {
    try {
        // Cambia la URL si usas IP local/dominio
        console.log('Fetching hotspots...');
        const response = await api.get('/v1/hotspots');
        console.log('Hotspots response status:', response.status);
        console.log('Hotspots data type:', typeof response.data);
        console.log('Hotspots data isArray:', Array.isArray(response.data));
        console.log('Hotspots data.data exists:', !!response.data.data);

        // Devuelve solo el array de focos
        return response.data.data || response.data;
    } catch (error) {
        console.error('Error obteniendo hotspots:', error);
        return [];
    }
}

/**
 * Example service for making authenticated requests to the reports API
 * This demonstrates how to use the configured API instance with automatic Bearer token injection
 */
export const reportService = {
    /**
     * Get all reports for authenticated user
     * @returns {Promise<any>}
     */
    async getMyReports() {
        try {
            const response = await api.get('/reports');
            return response.data;
        } catch (error) {
            console.error('Error fetching reports:', error);
            throw error;
        }
    },

    /**
     * Create new report
     * @param {object} reportData - Report data to create
     * @returns {Promise<any>}
     */
    async createReport(reportData: any) {
        try {
            const response = await api.post('/reports', reportData);
            return response.data;
        } catch (error) {
            console.error('Error creating report:', error);
            throw error;
        }
    },

    /**
     * Get report by ID
     * @param {string} id - Report ID
     * @returns {Promise<any>}
     */
    async getReportById(id: string) {
        try {
            const response = await api.get(`/reports/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching report:', error);
            throw error;
        }
    },

    /**
     * Update report
     * @param {string} id - Report ID
     * @param {object} reportData - Updated report data
     * @returns {Promise<any>}
     */
    async updateReport(id: string, reportData: any) {
        try {
            const response = await api.put(`/reports/${id}`, reportData);
            return response.data;
        } catch (error) {
            console.error('Error updating report:', error);
            throw error;
        }
    },

    /**
     * Delete report
     * @param {string} id - Report ID
     * @returns {Promise<any>}
     */
    async deleteReport(id: string) {
        try {
            const response = await api.delete(`/reports/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting report:', error);
            throw error;
        }
    }
};

// New fire report submission interfaces and functions
export interface IncidentType {
    id: string;
    nombre: string;
    codigo: string;
}

export interface SeverityLevel {
    id: string;
    nombre: string;
    codigo: string;
    color: string;
}

export interface FireReportSubmission {
    nombre_reportante: string;
    telefono_contacto?: string;
    nombre_lugar?: string;
    latitud: number;
    longitud: number;
    tipo_incidente_id?: string;
    gravedad_id?: string;
    comentario_adicional?: string;
}

// Submit a new fire report (public endpoint, no auth required)
export const submitFireReport = async (report: FireReportSubmission): Promise<any> => {
    try {
        const url = `${api.defaults.baseURL}/v1/reportes`;
        console.log('Submitting report to:', url);
        console.log('Report data:', JSON.stringify(report, null, 2));

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify(report),
        });

        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers);

        // Get the response text first
        const responseText = await response.text();
        console.log('Response text:', responseText);

        if (!response.ok) {
            // Try to parse as JSON, but if it fails, show the raw text
            try {
                const errorData = JSON.parse(responseText);
                throw new Error(errorData.message || 'Error al enviar el reporte');
            } catch (parseError) {
                throw new Error(`Server error (${response.status}): ${responseText.substring(0, 200)}`);
            }
        }

        // Try to parse the success response
        try {
            return JSON.parse(responseText);
        } catch (parseError) {
            console.log('Response is not JSON, but request was successful');
            // If the response status is OK (200-299) but not JSON, 
            // the report was likely created successfully
            return { success: true, message: 'Reporte enviado correctamente' };
        }
    } catch (error) {
        console.error('Error submitting fire report:', error);
        throw error;
    }
};

// Get incident types from API
export const getIncidentTypes = async (): Promise<IncidentType[]> => {
    try {
        const response = await api.get('/v1/tipo-incidentes');
        // Map API response to our interface
        return response.data.map((item: any) => ({
            id: item.id,
            nombre: item.nombre,
            codigo: item.codigo || item.nombre.toUpperCase()
        }));
    } catch (error) {
        console.log('Error fetching incident types from API (using fallback):', error);
        // Fallback to production UUIDs from brigadas.dasalas.shop
        return [
            { id: '627113a2-e713-42d9-96a6-c60a31ec6070', nombre: 'Forestal', codigo: 'FORESTAL' },
            { id: 'fb024b84-a1dc-442b-9531-a409a21a1d03', nombre: 'Estructural', codigo: 'ESTRUCTURAL' },
            { id: 'd323e24e-f14c-4b60-b0aa-3ed1e105ca61', nombre: 'Vehicular', codigo: 'VEHICULAR' },
            { id: 'a59a9cfd-9c61-4abe-b79a-785a9994ffe5', nombre: 'Industrial', codigo: 'INDUSTRIAL' },
            { id: 'fa9fb1c3-5c5d-4425-bdb9-c76458d005a3', nombre: 'Otro', codigo: 'OTRO' },
        ];
    }
};

// Get severity levels from API
export const getSeverityLevels = async (): Promise<SeverityLevel[]> => {
    try {
        const response = await api.get('/v1/gravedades');
        // Map API response to our interface
        return response.data.map((item: any) => ({
            id: item.id,
            nombre: item.nombre,
            codigo: item.codigo || item.nombre.toUpperCase(),
            color: item.color || '#ccc'
        }));
    } catch (error) {
        console.log('Error fetching severity levels from API (using fallback):', error);
        // Fallback to production UUIDs from brigadas.dasalas.shop
        return [
            { id: '3517de17-16a0-4052-a49d-fbd22cd274d2', nombre: 'Controlado', codigo: 'LEVE', color: '#90EE90' },
            { id: '970314f5-928f-42b9-bd1d-8b2451bb09cb', nombre: 'Contenido', codigo: 'MODERADO', color: '#FFD700' },
            { id: '37f466f3-8db8-4260-9f44-1cb57ad23af4', nombre: 'Activo', codigo: 'GRAVE', color: '#FF8C00' },
            { id: '83523328-3f71-4a45-b332-569523b5ff45', nombre: 'Fuera de control', codigo: 'CRITICO', color: '#DC143C' },
        ];
    }
};

// Animal report submission interface
export interface AnimalReportSubmission {
    incendio_id: string;
    latitud: number;
    longitud: number;
    direccion?: string;
    observaciones?: string;
    condicion_inicial_id: number;
    tipo_incidente_id: number;
    tamano: 'pequeno' | 'mediano' | 'grande';
    puede_moverse: boolean;
    traslado_inmediato: boolean;
    centro_id?: number | null;
    imagen?: any; // File/image object
}

// Submit animal report (second step after fire report)
export const submitAnimalReport = async (animalData: AnimalReportSubmission): Promise<any> => {
    try {
        const url = `${api.defaults.baseURL}/v1/reports`;
        console.log('Submitting animal report to:', url);
        console.log('Animal data:', JSON.stringify(animalData, null, 2));

        // Create FormData for multipart/form-data request
        const formData = new FormData();
        formData.append('incendio_id', animalData.incendio_id);
        formData.append('latitud', animalData.latitud.toString());
        formData.append('longitud', animalData.longitud.toString());
        formData.append('direccion', animalData.direccion || '');
        formData.append('observaciones', animalData.observaciones || '');
        formData.append('condicion_inicial_id', animalData.condicion_inicial_id.toString());
        formData.append('tipo_incidente_id', animalData.tipo_incidente_id.toString());
        formData.append('tamano', animalData.tamano);
        formData.append('puede_moverse', animalData.puede_moverse ? '1' : '0');
        formData.append('traslado_inmediato', animalData.traslado_inmediato ? '1' : '0');

        if (animalData.centro_id) {
            formData.append('centro_id', animalData.centro_id.toString());
        }

        // Add image if provided
        if (animalData.imagen) {
            const imageUri = animalData.imagen.uri;
            const filename = imageUri.split('/').pop() || 'image.jpg';
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : 'image/jpeg';

            formData.append('imagen', {
                uri: imageUri,
                name: filename,
                type: type,
            } as any);
        }

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                // Do NOT set Content-Type - let browser/fetch set it with boundary for multipart
            },
            body: formData,
        });

        console.log('Animal report response status:', response.status);

        const responseText = await response.text();
        console.log('Animal report response text:', responseText);

        if (!response.ok) {
            try {
                const errorData = JSON.parse(responseText);
                throw new Error(errorData.message || 'Error al enviar el reporte del animal');
            } catch (parseError) {
                throw new Error(`Server error (${response.status}): ${responseText.substring(0, 200)}`);
            }
        }

        try {
            return JSON.parse(responseText);
        } catch (parseError) {
            console.log('Animal report response is not JSON, but request was successful');
            return { success: true, message: 'Reporte del animal enviado correctamente' };
        }
    } catch (error) {
        console.error('Error submitting animal report:', error);
        throw error;
    }
};


/**
 * Example usage in a component:
 * 
 * import { reportService } from '../services/reportService';
 * import { useAuth } from '../context/AuthContext';
 * 
 * const ReportsScreen = () => {
 *   const { isAuthenticated } = useAuth();
 *   const [reports, setReports] = useState([]);
 *   const [loading, setLoading] = useState(true);
 * 
 *   useEffect(() => {
 *     if (isAuthenticated) {
 *       loadReports();
 *     }
 *   }, [isAuthenticated]);
 * 
 *   const loadReports = async () => {
 *     try {
 *       const data = await reportService.getMyReports();
 *       setReports(data);
 *     } catch (error) {
 *       Alert.alert('Error', 'No se pudieron cargar los reportes');
 *     } finally {
 *       setLoading(false);
 *     }
 *   };
 * 
 *   // ... rest of component
 * };
 */
