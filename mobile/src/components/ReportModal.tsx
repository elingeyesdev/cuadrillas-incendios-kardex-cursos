import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import {
    submitFireReport,
    submitAnimalReport,
    getIncidentTypes,
    getSeverityLevels,
    IncidentType,
    SeverityLevel,
    FireReportSubmission,
} from '../services/reportService';

interface ReportModalProps {
    visible: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const ReportModal = ({ visible, onClose, onSuccess }: ReportModalProps) => {
    const [nombreReportante, setNombreReportante] = useState('');
    const [telefonoContacto, setTelefonoContacto] = useState('');
    const [nombreLugar, setNombreLugar] = useState('');
    const [comentarioAdicional, setComentarioAdicional] = useState('');
    const [selectedIncidentType, setSelectedIncidentType] = useState<string>('');
    const [selectedSeverity, setSelectedSeverity] = useState<string>('');
    const [incidentTypes, setIncidentTypes] = useState<IncidentType[]>([]);
    const [severityLevels, setSeverityLevels] = useState<SeverityLevel[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Animal injury state
    const [animalPresente, setAnimalPresente] = useState<'no' | 'si'>('no');
    const [animalImagen, setAnimalImagen] = useState<any>(null);
    const [estadoAnimal, setEstadoAnimal] = useState<string>('');
    const [tipoIncidenteAnimal, setTipoIncidenteAnimal] = useState<string>('1'); // Default to "Incendio cercano - Alto"
    const [tamanoAnimal, setTamanoAnimal] = useState<'pequeno' | 'mediano' | 'grande'>('mediano');
    const [puedeMoverse, setPuedeMoverse] = useState<'no' | 'si'>('no');

    // Map state - Centered on Santa Cruz, Bolivia
    const [markerCoordinate, setMarkerCoordinate] = useState<{ latitude: number; longitude: number } | null>(null);
    const [mapRegion, setMapRegion] = useState<Region>({
        latitude: -17.7833,
        longitude: -63.1821,
        latitudeDelta: 0.03,
        longitudeDelta: 0.03,
    });
    const [isGeocodingLoading, setIsGeocodingLoading] = useState(false);

    useEffect(() => {
        if (visible) {
            loadFormData();
        }
    }, [visible]);

    const loadFormData = async () => {
        try {
            const types = await getIncidentTypes();
            const levels = await getSeverityLevels();
            setIncidentTypes(types);
            setSeverityLevels(levels);
        } catch (error) {
            // Silently handle errors - functions already have fallback data
            // Errors are logged in the service functions
        }
    };

    // Reverse geocoding function to get place name from coordinates
    const getPlaceName = async (latitude: number, longitude: number): Promise<string> => {
        try {
            const geocode = await Location.reverseGeocodeAsync({
                latitude,
                longitude,
            });

            if (geocode && geocode.length > 0) {
                const location = geocode[0];
                let placeName = '';

                // Build place name with available components
                if (location.name && location.name !== location.street) {
                    placeName += location.name;
                }

                if (location.street) {
                    if (placeName) placeName += ', ';
                    placeName += location.street;
                }

                if (location.streetNumber) {
                    if (placeName) placeName += ' ';
                    placeName += location.streetNumber;
                }

                if (location.district && location.district !== location.city) {
                    if (placeName) placeName += ', ';
                    placeName += location.district;
                }

                if (location.city) {
                    if (placeName) placeName += ', ';
                    placeName += location.city;
                }

                // Fallback to region if nothing else available
                if (!placeName && location.region) {
                    placeName = location.region;
                }

                return placeName || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
            }
        } catch (error) {
            console.log('Geocoding error:', error);
        }

        // Fallback to coordinates if geocoding fails
        return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    };

    const pickAnimalImage = async () => {
        try {
            const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (permissionResult.granted === false) {
                Alert.alert('Permisos requeridos', 'Se necesita permiso para acceder a la galería');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                setAnimalImagen(result.assets[0]);
            }
        } catch (error) {
            console.log('Error picking image:', error);
            Alert.alert('Error', 'No se pudo seleccionar la imagen');
        }
    };

    const takeAnimalPhoto = async () => {
        try {
            const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

            if (permissionResult.granted === false) {
                Alert.alert('Permisos requeridos', 'Se necesita permiso para acceder a la cámara');
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                setAnimalImagen(result.assets[0]);
            }
        } catch (error) {
            console.log('Error taking photo:', error);
            Alert.alert('Error', 'No se pudo tomar la foto');
        }
    };

    const handleMapPress = async (event: any) => {
        const { latitude, longitude } = event.nativeEvent.coordinate;
        setMarkerCoordinate({ latitude, longitude });

        // Auto-fill place name with reverse geocoding
        setIsGeocodingLoading(true);
        try {
            const placeName = await getPlaceName(latitude, longitude);
            setNombreLugar(placeName);
        } catch (error) {
            console.log('Error getting place name:', error);
        } finally {
            setIsGeocodingLoading(false);
        }
    };

    const validateForm = (): boolean => {
        if (!nombreReportante.trim()) {
            Alert.alert('Error', 'El nombre del reportante es obligatorio');
            return false;
        }

        if (!markerCoordinate) {
            Alert.alert('Error', 'Debe marcar la ubicación del incidente en el mapa');
            return false;
        }

        // Validate animal fields if animal is present
        if (animalPresente === 'si') {
            if (!estadoAnimal) {
                Alert.alert('Error', 'Debe seleccionar el estado inicial del animal');
                return false;
            }
        }

        return true;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        setIsSubmitting(true);

        try {
            // Step 1: Submit main fire report
            const report: FireReportSubmission = {
                nombre_reportante: nombreReportante.trim(),
                latitud: markerCoordinate!.latitude,
                longitud: markerCoordinate!.longitude,
            };

            // Add optional fields if provided
            if (telefonoContacto.trim()) {
                report.telefono_contacto = telefonoContacto.trim();
            }
            if (nombreLugar.trim()) {
                report.nombre_lugar = nombreLugar.trim();
            }
            if (comentarioAdicional.trim()) {
                report.comentario_adicional = comentarioAdicional.trim();
            }
            // Add incident type if selected (UUIDs now match database)
            if (selectedIncidentType) {
                report.tipo_incidente_id = selectedIncidentType;
            }
            // Add severity level if selected (UUIDs now match database)
            if (selectedSeverity) {
                report.gravedad_id = selectedSeverity;
            }

            const fireReportResponse = await submitFireReport(report);
            console.log('Fire report response:', fireReportResponse);

            // Step 2: If animal is present, submit animal report
            if (animalPresente === 'si') {
                try {
                    const animalReport = {
                        incendio_id: fireReportResponse.id || fireReportResponse.data?.id || '',
                        latitud: markerCoordinate!.latitude,
                        longitud: markerCoordinate!.longitude,
                        direccion: nombreLugar.trim() || '',
                        observaciones: comentarioAdicional.trim() || 'Sin observaciones adicionales',
                        condicion_inicial_id: parseInt(estadoAnimal),
                        tipo_incidente_id: parseInt(tipoIncidenteAnimal),
                        tamano: tamanoAnimal,
                        puede_moverse: puedeMoverse === 'si',
                        traslado_inmediato: false,
                        centro_id: null,
                        imagen: animalImagen,
                    };

                    const animalResponse = await submitAnimalReport(animalReport);
                    console.log('Animal report response:', animalResponse);

                    Alert.alert(
                        'Éxito',
                        'El reporte de incendio y el reporte del animal han sido enviados correctamente',
                        [
                            {
                                text: 'OK',
                                onPress: () => {
                                    resetForm();
                                    onSuccess();
                                    onClose();
                                },
                            },
                        ]
                    );
                } catch (animalError: any) {
                    console.error('Error submitting animal report:', animalError);
                    // Fire report succeeded, but animal report failed
                    Alert.alert(
                        'Advertencia',
                        'El reporte de incendio fue enviado correctamente, pero hubo un error al enviar el reporte del animal. Por favor, intente reportar el animal nuevamente.',
                        [
                            {
                                text: 'OK',
                                onPress: () => {
                                    resetForm();
                                    onSuccess();
                                    onClose();
                                },
                            },
                        ]
                    );
                }
            } else {
                // No animal, only fire report
                Alert.alert(
                    'Éxito',
                    'El reporte ha sido enviado correctamente',
                    [
                        {
                            text: 'OK',
                            onPress: () => {
                                resetForm();
                                onSuccess();
                                onClose();
                            },
                        },
                    ]
                );
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'No se pudo enviar el reporte');
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setNombreReportante('');
        setTelefonoContacto('');
        setNombreLugar('');
        setComentarioAdicional('');
        setSelectedIncidentType('');
        setSelectedSeverity('');
        setMarkerCoordinate(null);

        // Reset animal fields
        setAnimalPresente('no');
        setAnimalImagen(null);
        setEstadoAnimal('');
        setTipoIncidenteAnimal('1');
        setTamanoAnimal('mediano');
        setPuedeMoverse('no');
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={false}
            onRequestClose={handleClose}
        >
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Información del Reporte</Text>
                    <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                        <Ionicons name="close" size={28} color="#000" />
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Info Banner */}
                    <View style={styles.infoBanner}>
                        <Ionicons name="information-circle" size={24} color="#fff" />
                        <Text style={styles.infoBannerText}>
                            Complete el formulario para reportar un incidente. Los campos marcados con * son obligatorios.
                        </Text>
                    </View>

                    {/* Form Fields */}
                    <View style={styles.formSection}>
                        <Text style={styles.label}>
                            Nombre Completo <Text style={styles.required}>*</Text>
                        </Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej: Juan Pérez"
                            value={nombreReportante}
                            onChangeText={setNombreReportante}
                            editable={!isSubmitting}
                        />

                        <Text style={styles.label}>Teléfono de Contacto</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej: 77123456"
                            value={telefonoContacto}
                            onChangeText={setTelefonoContacto}
                            keyboardType="phone-pad"
                            editable={!isSubmitting}
                        />

                        <View style={styles.row}>
                            <View style={styles.column}>
                                <Text style={styles.label}>Tipo de Incidente</Text>
                                <TouchableOpacity
                                    style={styles.selectButton}
                                    onPress={() => {
                                        if (isSubmitting) return;
                                        Alert.alert(
                                            'Tipo de Incidente',
                                            'Seleccione una opción',
                                            [
                                                { text: 'Ninguno', onPress: () => setSelectedIncidentType('') },
                                                ...incidentTypes.map(type => ({
                                                    text: type.nombre,
                                                    onPress: () => setSelectedIncidentType(type.id)
                                                })),
                                                { text: 'Cancelar', style: 'cancel' }
                                            ]
                                        );
                                    }}
                                    disabled={isSubmitting}
                                >
                                    <Text style={[styles.selectButtonText, !selectedIncidentType && styles.placeholderText]}>
                                        {selectedIncidentType
                                            ? incidentTypes.find(t => t.id === selectedIncidentType)?.nombre
                                            : 'Seleccione una opción'}
                                    </Text>
                                    <Ionicons name="chevron-down" size={20} color="#666" />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.column}>
                                <Text style={styles.label}>Nivel de Gravedad</Text>
                                <TouchableOpacity
                                    style={styles.selectButton}
                                    onPress={() => {
                                        if (isSubmitting) return;
                                        Alert.alert(
                                            'Nivel de Gravedad',
                                            'Seleccione una opción',
                                            [
                                                { text: 'Ninguno', onPress: () => setSelectedSeverity('') },
                                                ...severityLevels.map(level => ({
                                                    text: level.nombre,
                                                    onPress: () => setSelectedSeverity(level.id)
                                                })),
                                                { text: 'Cancelar', style: 'cancel' }
                                            ]
                                        );
                                    }}
                                    disabled={isSubmitting}
                                >
                                    <Text style={[styles.selectButtonText, !selectedSeverity && styles.placeholderText]}>
                                        {selectedSeverity
                                            ? severityLevels.find(l => l.id === selectedSeverity)?.nombre
                                            : 'Seleccione una opción'}
                                    </Text>
                                    <Ionicons name="chevron-down" size={20} color="#666" />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <Text style={styles.label}>Nombre del Lugar</Text>
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={[styles.input, isGeocodingLoading && styles.inputLoading]}
                                placeholder="Ej: Cerca del parque central"
                                value={nombreLugar}
                                onChangeText={setNombreLugar}
                                editable={!isSubmitting && !isGeocodingLoading}
                            />
                            {isGeocodingLoading && (
                                <View style={styles.inputLoadingIndicator}>
                                    <ActivityIndicator size="small" color="#666" />
                                </View>
                            )}
                        </View>

                        <Text style={styles.label}>Comentarios Adicionales</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Describa con detalle lo que está sucediendo..."
                            value={comentarioAdicional}
                            onChangeText={setComentarioAdicional}
                            multiline
                            numberOfLines={4}
                            editable={!isSubmitting}
                        />

                        {/* Animal Injury Section */}
                        <View style={styles.animalSection}>
                            <Text style={styles.sectionTitle}>
                                <Ionicons name="paw" size={18} color="#d9534f" /> Información del Animal
                            </Text>

                            <Text style={styles.label}>¿Hay algún animal herido presente?</Text>
                            <View style={styles.radioGroup}>
                                <TouchableOpacity
                                    style={styles.radioOption}
                                    onPress={() => setAnimalPresente('no')}
                                    disabled={isSubmitting}
                                >
                                    <View style={[styles.radioCircle, animalPresente === 'no' && styles.radioCircleSelected]}>
                                        {animalPresente === 'no' && <View style={styles.radioInner} />}
                                    </View>
                                    <Text style={styles.radioLabel}>No</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.radioOption}
                                    onPress={() => setAnimalPresente('si')}
                                    disabled={isSubmitting}
                                >
                                    <View style={[styles.radioCircle, animalPresente === 'si' && styles.radioCircleSelected]}>
                                        {animalPresente === 'si' && <View style={styles.radioInner} />}
                                    </View>
                                    <Text style={styles.radioLabel}>Sí</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Additional animal fields shown only when "Sí" is selected */}
                            {animalPresente === 'si' && (
                                <View style={styles.animalDetailsContainer}>
                                    {/* Animal Image */}
                                    <Text style={styles.label}>Imagen del Animal (Opcional)</Text>
                                    <View style={styles.imagePickerContainer}>
                                        {animalImagen ? (
                                            <View style={styles.imagePreviewContainer}>
                                                <Text style={styles.imageSelectedText}>
                                                    <Ionicons name="checkmark-circle" size={16} color="#5cb85c" /> Imagen seleccionada
                                                </Text>
                                                <TouchableOpacity
                                                    style={styles.removeImageButton}
                                                    onPress={() => setAnimalImagen(null)}
                                                    disabled={isSubmitting}
                                                >
                                                    <Ionicons name="close-circle" size={20} color="#d9534f" />
                                                </TouchableOpacity>
                                            </View>
                                        ) : (
                                            <View style={styles.imageButtonsRow}>
                                                <TouchableOpacity
                                                    style={styles.imageButton}
                                                    onPress={takeAnimalPhoto}
                                                    disabled={isSubmitting}
                                                >
                                                    <Ionicons name="camera" size={20} color="#fff" />
                                                    <Text style={styles.imageButtonText}>Tomar Foto</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity
                                                    style={styles.imageButton}
                                                    onPress={pickAnimalImage}
                                                    disabled={isSubmitting}
                                                >
                                                    <Ionicons name="images" size={20} color="#fff" />
                                                    <Text style={styles.imageButtonText}>Galería</Text>
                                                </TouchableOpacity>
                                            </View>
                                        )}
                                    </View>

                                    {/* Animal Condition */}
                                    <Text style={styles.label}>
                                        Estado inicial del animal <Text style={styles.required}>*</Text>
                                    </Text>
                                    <TouchableOpacity
                                        style={styles.selectButton}
                                        onPress={() => {
                                            if (isSubmitting) return;
                                            Alert.alert(
                                                'Estado inicial del animal',
                                                'Seleccione una opción',
                                                [
                                                    { text: 'Herido leve', onPress: () => setEstadoAnimal('1') },
                                                    { text: 'Herido grave', onPress: () => setEstadoAnimal('2') },
                                                    { text: 'Inconsciente', onPress: () => setEstadoAnimal('3') },
                                                    { text: 'Deshidratado', onPress: () => setEstadoAnimal('4') },
                                                    { text: 'Quemaduras', onPress: () => setEstadoAnimal('5') },
                                                    { text: 'Desorientado / shock', onPress: () => setEstadoAnimal('6') },
                                                    { text: 'Atascado / atrapado', onPress: () => setEstadoAnimal('7') },
                                                    { text: 'Difícil acceso', onPress: () => setEstadoAnimal('8') },
                                                    { text: 'Desconocido', onPress: () => setEstadoAnimal('9') },
                                                    { text: 'Cancelar', style: 'cancel' }
                                                ]
                                            );
                                        }}
                                        disabled={isSubmitting}
                                    >
                                        <Text style={[styles.selectButtonText, !estadoAnimal && styles.placeholderText]}>
                                            {estadoAnimal ?
                                                ['Herido leve', 'Herido grave', 'Inconsciente', 'Deshidratado', 'Quemaduras',
                                                    'Desorientado / shock', 'Atascado / atrapado', 'Difícil acceso', 'Desconocido'][parseInt(estadoAnimal) - 1]
                                                : 'Seleccione el estado del animal'}
                                        </Text>
                                        <Ionicons name="chevron-down" size={20} color="#666" />
                                    </TouchableOpacity>

                                    {/* Animal Size */}
                                    <Text style={styles.label}>
                                        Tamaño del animal <Text style={styles.required}>*</Text>
                                    </Text>
                                    <View style={styles.radioGroup}>
                                        <TouchableOpacity
                                            style={styles.radioOption}
                                            onPress={() => setTamanoAnimal('pequeno')}
                                            disabled={isSubmitting}
                                        >
                                            <View style={[styles.radioCircle, tamanoAnimal === 'pequeno' && styles.radioCircleSelected]}>
                                                {tamanoAnimal === 'pequeno' && <View style={styles.radioInner} />}
                                            </View>
                                            <Text style={styles.radioLabel}>Pequeño</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={styles.radioOption}
                                            onPress={() => setTamanoAnimal('mediano')}
                                            disabled={isSubmitting}
                                        >
                                            <View style={[styles.radioCircle, tamanoAnimal === 'mediano' && styles.radioCircleSelected]}>
                                                {tamanoAnimal === 'mediano' && <View style={styles.radioInner} />}
                                            </View>
                                            <Text style={styles.radioLabel}>Mediano</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={styles.radioOption}
                                            onPress={() => setTamanoAnimal('grande')}
                                            disabled={isSubmitting}
                                        >
                                            <View style={[styles.radioCircle, tamanoAnimal === 'grande' && styles.radioCircleSelected]}>
                                                {tamanoAnimal === 'grande' && <View style={styles.radioInner} />}
                                            </View>
                                            <Text style={styles.radioLabel}>Grande</Text>
                                        </TouchableOpacity>
                                    </View>

                                    {/* Can Move */}
                                    <Text style={styles.label}>
                                        ¿Puede moverse? <Text style={styles.required}>*</Text>
                                    </Text>
                                    <View style={styles.radioGroup}>
                                        <TouchableOpacity
                                            style={styles.radioOption}
                                            onPress={() => setPuedeMoverse('si')}
                                            disabled={isSubmitting}
                                        >
                                            <View style={[styles.radioCircle, puedeMoverse === 'si' && styles.radioCircleSelected]}>
                                                {puedeMoverse === 'si' && <View style={styles.radioInner} />}
                                            </View>
                                            <Text style={styles.radioLabel}>Sí</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={styles.radioOption}
                                            onPress={() => setPuedeMoverse('no')}
                                            disabled={isSubmitting}
                                        >
                                            <View style={[styles.radioCircle, puedeMoverse === 'no' && styles.radioCircleSelected]}>
                                                {puedeMoverse === 'no' && <View style={styles.radioInner} />}
                                            </View>
                                            <Text style={styles.radioLabel}>No</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            )}
                        </View>

                        <Text style={styles.label}>
                            Ubicación del Incidente <Text style={styles.required}>*</Text>
                        </Text>
                        <Text style={styles.mapHint}>
                            <Ionicons name="location" size={14} color="#666" /> Toque en el mapa para marcar la ubicación. El nombre del lugar se completará automáticamente.
                        </Text>

                        {markerCoordinate && (
                            <View style={styles.coordinatesDisplay}>
                                <Text style={styles.coordinatesText}>
                                    Lat: {markerCoordinate.latitude.toFixed(6)}, Lon: {markerCoordinate.longitude.toFixed(6)}
                                </Text>
                            </View>
                        )}

                        <View style={styles.mapContainer}>
                            <MapView
                                style={styles.map}
                                initialRegion={mapRegion}
                                onPress={handleMapPress}
                            >
                                {markerCoordinate && (
                                    <Marker coordinate={markerCoordinate}>
                                        <View style={styles.customMarker}>
                                            <Ionicons name="flame" size={30} color="#c41e3a" />
                                        </View>
                                    </Marker>
                                )}
                            </MapView>
                        </View>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity
                            style={[styles.button, styles.submitButton, isSubmitting && styles.buttonDisabled]}
                            onPress={handleSubmit}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Ionicons name="send" size={20} color="#fff" />
                                    <Text style={styles.buttonText}>Enviar Reporte</Text>
                                </>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.button, styles.cancelButton]}
                            onPress={handleClose}
                            disabled={isSubmitting}
                        >
                            <Ionicons name="close-circle" size={20} color="#666" />
                            <Text style={[styles.buttonText, styles.cancelButtonText]}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>
        </Modal>
    );
};

export default ReportModal;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f3f3f3',
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 15,
        backgroundColor: '#d9534f',
        borderBottomWidth: 1,
        borderBottomColor: '#c9302c',
    },

    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#fff',
    },

    closeButton: {
        padding: 5,
    },

    scrollContent: {
        paddingBottom: 30,
    },

    infoBanner: {
        flexDirection: 'row',
        backgroundColor: '#5bc0de',
        padding: 15,
        marginHorizontal: 20,
        marginTop: 20,
        borderRadius: 8,
        gap: 10,
    },

    infoBannerText: {
        flex: 1,
        color: '#fff',
        fontSize: 14,
        lineHeight: 20,
    },

    formSection: {
        paddingHorizontal: 20,
        marginTop: 20,
    },

    label: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
        marginTop: 15,
    },

    required: {
        color: '#d9534f',
    },

    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 6,
        paddingHorizontal: 15,
        paddingVertical: 12,
        fontSize: 15,
        color: '#333',
    },

    inputContainer: {
        position: 'relative',
    },

    inputLoading: {
        backgroundColor: '#f8f9fa',
        opacity: 0.7,
    },

    inputLoadingIndicator: {
        position: 'absolute',
        right: 15,
        top: 12,
    },

    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },

    row: {
        flexDirection: 'row',
        gap: 10,
    },

    column: {
        flex: 1,
    },

    selectButton: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 6,
        paddingHorizontal: 15,
        paddingVertical: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    selectButtonText: {
        fontSize: 15,
        color: '#333',
    },

    placeholderText: {
        color: '#999',
    },

    mapHint: {
        fontSize: 13,
        color: '#666',
        marginBottom: 10,
        fontStyle: 'italic',
    },

    coordinatesDisplay: {
        backgroundColor: '#f8f9fa',
        padding: 10,
        borderRadius: 6,
        marginBottom: 10,
    },

    coordinatesText: {
        fontSize: 13,
        color: '#666',
        fontFamily: 'monospace',
    },

    mapContainer: {
        height: 300,
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#ddd',
    },

    map: {
        width: '100%',
        height: '100%',
    },

    customMarker: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 5,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
    },

    buttonContainer: {
        paddingHorizontal: 20,
        marginTop: 30,
        gap: 15,
    },

    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        borderRadius: 8,
        gap: 10,
    },

    submitButton: {
        backgroundColor: '#d9534f',
    },

    cancelButton: {
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#ddd',
    },

    buttonDisabled: {
        opacity: 0.6,
    },

    buttonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },

    cancelButtonText: {
        color: '#666',
    },

    // Animal section styles
    animalSection: {
        marginTop: 30,
        paddingTop: 20,
        borderTopWidth: 2,
        borderTopColor: '#e0e0e0',
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#333',
        marginBottom: 15,
        flexDirection: 'row',
        alignItems: 'center',
    },

    radioGroup: {
        flexDirection: 'row',
        gap: 20,
        marginBottom: 10,
    },

    radioOption: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    radioCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#ddd',
        alignItems: 'center',
        justifyContent: 'center',
    },

    radioCircleSelected: {
        borderColor: '#d9534f',
    },

    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#d9534f',
    },

    radioLabel: {
        fontSize: 15,
        color: '#333',
    },

    animalDetailsContainer: {
        marginTop: 20,
        paddingTop: 20,
        borderTopWidth: 1,
        borderTopColor: '#e9ecef',
    },

    imagePickerContainer: {
        marginBottom: 15,
    },

    imagePreviewContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#f8f9fa',
        padding: 15,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#5cb85c',
    },

    imageSelectedText: {
        fontSize: 14,
        color: '#5cb85c',
        fontWeight: '600',
    },

    removeImageButton: {
        padding: 5,
    },

    imageButtonsRow: {
        flexDirection: 'row',
        gap: 10,
    },

    imageButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#5bc0de',
        padding: 12,
        borderRadius: 6,
        gap: 8,
    },

    imageButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});
