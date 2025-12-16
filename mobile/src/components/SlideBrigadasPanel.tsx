import React, { useRef, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    Animated,
    TouchableOpacity,
    FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Brigade {
    id: string;
    teamName: string;
    leaderName: string;
    leaderContact: string;
}

interface Props {
    visible: boolean;
    onToggle: () => void;
    brigades: Brigade[];
}

const SlideBrigadasPanel = ({ visible, onToggle, brigades }: Props) => {
    const slideAnim = useRef(new Animated.Value(-260)).current;

    useEffect(() => {
        Animated.timing(slideAnim, {
            toValue: visible ? 0 : -260,
            duration: 250,
            useNativeDriver: true,
        }).start();
    }, [visible]);

    return (
        <Animated.View
            style={[styles.container, { transform: [{ translateX: slideAnim }] }]}
        >
            {/* TITULO */}
            <View style={styles.header}>
                <Ionicons name="people-outline" size={20} color="#000" />
                <Text style={styles.headerTitle}>Brigadas</Text>
                <Text style={styles.count}>({brigades.length})</Text>
            </View>

            {/* LISTA */}
            <FlatList
                data={brigades}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.brigadeItem}>
                        <View style={styles.brigadeInfo}>
                            <Text style={styles.teamName}>{item.teamName}</Text>
                            <Text style={styles.leaderLabel}>Líder:</Text>
                            <Text style={styles.leaderName}>{item.leaderName}</Text>
                            <Text style={styles.leaderContact}>{item.leaderContact}</Text>
                        </View>
                    </View>
                )}
            />

            {/* TEAM ICON */}
            <TouchableOpacity style={styles.fireButton} onPress={onToggle}>
                <Ionicons
                    name="people"
                    size={26}
                    color="#fff"
                />
            </TouchableOpacity>
        </Animated.View>
    );
};

export default SlideBrigadasPanel;

/* 🎨 ESTILOS */
const styles = StyleSheet.create({
    container: {
        position: "absolute",
        left: 0,
        top: 100,
        bottom: 40,
        width: 260,
        backgroundColor: "#ffffff",
        borderTopRightRadius: 16,
        borderBottomRightRadius: 16,
        paddingHorizontal: 15,
        paddingTop: 15,
        elevation: 6,
        shadowColor: "#000",
        shadowOpacity: 0.25,
        shadowRadius: 6,
        shadowOffset: { width: 2, height: 3 },
        zIndex: 18,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },

    headerTitle: {
        fontSize: 16,
        fontWeight: "700",
        marginLeft: 6,
    },

    count: {
        fontSize: 14,
        marginLeft: 4,
    },

    brigadeItem: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#eaeaea",
    },

    brigadeInfo: {
        gap: 4,
    },

    teamName: {
        fontSize: 15,
        fontWeight: "700",
        color: "#000",
        marginBottom: 4,
    },

    leaderLabel: {
        fontSize: 11,
        color: "#888",
        fontWeight: "600",
        textTransform: "uppercase",
    },

    leaderName: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
    },

    leaderContact: {
        fontSize: 13,
        color: "#666",
    },

    fireButton: {
        position: "absolute",
        right: -26,
        top: "65%",
        transform: [{ translateY: -20 }],
        width: 26,
        height: 40,
        backgroundColor: "#4b545c",
        borderTopRightRadius: 10,
        borderBottomRightRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
});
