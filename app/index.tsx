import { Box } from '@/components/ui/box';
import { Divider } from '@/components/ui/divider';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import {
  Input,
  InputField,
  InputSlot,
} from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { Colors } from '@/constants/theme';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { Pressable, ScrollView, Alert } from 'react-native';
import { useState } from 'react';
import {
  Skeleton,
  SkeletonText,
} from '@/components/ui/skeleton';
import axios from 'axios';

type SongResult = {
  _id: string;
  title: string;
  author: string;
  lyrics: string;
};

const capitalizeWords = (str: string) => {
  if (!str) return '';
  return str
    .split(' ')
    .map(
      (word) =>
        word.charAt(0).toUpperCase() +
        word.slice(1).toLowerCase(),
    )
    .join(' ');
};

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [resultType, setResultType] = useState<
    'none' | 'exact' | 'options'
  >('none');
  const [results, setResults] = useState<SongResult[]>([]);
  const [selectedSong, setSelectedSong] =
    useState<SongResult | null>(null);

  const [searchTitle, setSearchTitle] = useState('');
  const [searchArtist, setSearchArtist] = useState('');

  // 1. FUNCIÓN PRINCIPAL DE BÚSQUEDA
  const handleSearch = async () => {
    const tituloLimpio = searchTitle.trim().toLowerCase();
    const autorLimpio = searchArtist.trim().toLowerCase();

    if (tituloLimpio === '') {
      Alert.alert(
        'Aviso',
        'Por favor ingresá al menos el título de la canción.',
      );
      return;
    }

    setIsLoading(true);
    setResultType('none');
    setSelectedSong(null);

    try {
      const response = await axios.post(
        'https://cancionero-node.onrender.com/api/letras',
        {
          title: tituloLimpio,
          author: autorLimpio,
        },
      );

      const backendResponse = response.data;

      if (
        backendResponse &&
        backendResponse.type === 'exact'
      ) {
        const cancion = backendResponse.data;
        setSelectedSong(cancion);
        setResults([cancion]);
        setResultType('exact');

        // --- AUTOGUARDADO SILENCIOSO ---
        // Se ejecuta por detrás sin bloquear la pantalla ni tirar alertas al usuario.
        // Si ya estaba en la base de datos, el servidor devolverá error, pero el .catch() lo silencia.
        axios
          .post(
            'https://cancionero-node.onrender.com/api/letras/guardar',
            {
              title: cancion.title,
              author: cancion.author,
              lyrics: cancion.lyrics,
            },
          )
          .catch((err) =>
            console.log(
              'Autoguardado omitido (probablemente ya existía)',
            ),
          );
      } else if (
        (backendResponse &&
          backendResponse.type === 'options') ||
        Array.isArray(backendResponse.data)
      ) {
        setResults(backendResponse.data);
        setResultType('options');
      } else {
        Alert.alert(
          'Sin resultados',
          'No pudimos encontrar esa canción.',
        );
        setResultType('none');
      }
    } catch (error) {
      console.error(
        'Error en la petición a la API:',
        error,
      );
      Alert.alert(
        'Error',
        'Hubo un problema al conectar con el servidor.',
      );
      setResultType('none');
    } finally {
      setIsLoading(false);
    }
  };

  // 2. NUEVA FUNCIÓN: Buscar la letra de una opción específica
  const fetchLyricsForOption = async (
    selectedOption: SongResult,
  ) => {
    setIsLoading(true);
    setResultType('none');

    try {
      const response = await axios.post(
        'https://cancionero-node.onrender.com/api/letras',
        {
          title: selectedOption.title,
          author: selectedOption.author,
        },
      );

      const backendResponse = response.data;

      if (
        backendResponse &&
        backendResponse.type === 'exact'
      ) {
        setSelectedSong(backendResponse.data);
        setResultType('exact');
      } else {
        Alert.alert(
          'Error',
          'No se pudo cargar la letra de esta versión.',
        );
        setResultType('options');
      }
    } catch (error) {
      console.error(
        'Error obteniendo la letra específica:',
        error,
      );
      Alert.alert(
        'Error',
        'Hubo un problema al conectar con el servidor.',
      );
      setResultType('options');
    } finally {
      setIsLoading(false);
    }
  };

  // 3. NUEVA FUNCIÓN: Guardar la canción en tu MongoDB manualmente
  const handleSaveSong = async () => {
    if (!selectedSong) return;

    try {
      await axios.post(
        'https://cancionero-node.onrender.com/api/letras/guardar',
        {
          title: selectedSong.title,
          author: selectedSong.author,
          lyrics: selectedSong.lyrics,
        },
      );

      Alert.alert(
        '¡Éxito!',
        'La canción se guardó en tu base de datos.',
      );
    } catch (error) {
      console.error('Error al guardar la canción:', error);
      Alert.alert(
        'Aviso',
        'Esta canción ya está guardada o hubo un problema de conexión.',
      );
    }
  };

  return (
    <ScrollView
      className="px-4"
      showsVerticalScrollIndicator={false}
    >
      {/* HEADER */}
      <HStack
        reversed={false}
        className="items-center mt-4"
        space="md"
      >
        <MaterialCommunityIcons
          className="rounded-full bg-orange-600 p-3"
          name="water"
          size={30}
          color="white"
        />
        <Box>
          <Heading size="3xl">Selah SongBook</Heading>
          <Text>
            Encuentra la letra de tu cancion cristiana.
          </Text>
        </Box>
      </HStack>

      {/* BUSCADOR */}
      <VStack space="md" className="mt-6">
        <Input
          className="rounded-lg h-[50px]"
          style={{
            backgroundColor: Colors.dark.background,
          }}
          variant="outline"
        >
          <InputSlot>
            <MaterialIcons
              className="px-3"
              name="search"
              size={24}
              color="white"
            />
          </InputSlot>
          <InputField
            placeholder="Titulo de la cancion"
            value={searchTitle}
            onChangeText={setSearchTitle}
          />
        </Input>

        <HStack className="w-full" space="md">
          <Input
            className="rounded-lg h-[50px] flex-1"
            style={{
              backgroundColor: Colors.dark.background,
            }}
            variant="outline"
          >
            <InputSlot>
              <FontAwesome5
                className="px-3"
                name="user-alt"
                size={24}
                color="white"
              />
            </InputSlot>
            <InputField
              placeholder="Autor / Artista (opcional)"
              value={searchArtist}
              onChangeText={setSearchArtist}
            />
          </Input>
          <Pressable
            className="justify-center items-center rounded-lg h-[50px] px-6 bg-orange-600 active:bg-orange-800"
            onPress={handleSearch}
          >
            <MaterialIcons
              name="search"
              size={24}
              color="white"
            />
          </Pressable>
        </HStack>
      </VStack>

      <Divider className="my-8" />

      {/* --- ÁREA DINÁMICA --- */}
      <Box className="pb-10">
        {/* CASO 0: ESTADO INICIAL */}
        {!isLoading && resultType === 'none' && (
          <VStack
            className="items-center justify-center text-center mt-4"
            space="lg"
          >
            <Box className="rounded-full bg-orange-600 p-6 shadow-xl shadow-orange-500/50">
              <MaterialCommunityIcons
                name="water"
                size={60}
                color="white"
              />
            </Box>
            <Heading size="2xl">
              ¿Qué canción buscás?
            </Heading>
            <Text className="w-[200px] text-center">
              Ingresá el título arriba. El autor es opcional
              pero ayuda a afinar la búsqueda.
            </Text>
            <Box
              className="rounded-full px-4 py-2"
              style={{
                backgroundColor: Colors.dark.background,
              }}
            >
              <Text className="text-orange-600">
                Probá &quot;Océano&quot; - &quot;Sublime
                Gracia&quot;
              </Text>
            </Box>
          </VStack>
        )}

        {/* CASO 1: CARGANDO */}
        {isLoading && (
          <VStack space="xl">
            <Box className="items-center mb-4">
              <Skeleton
                variant="rounded"
                className="h-8 w-3/4 bg-gray-800"
              />
              <Skeleton
                variant="rounded"
                className="h-4 w-1/2 bg-gray-800 mt-2"
              />
            </Box>
            <SkeletonText
              _lines={4}
              className="h-4 bg-gray-800"
              gap={2}
            />
          </VStack>
        )}

        {/* CASO 2: RESULTADO EXACTO O CANCIÓN SELECCIONADA */}
        {!isLoading &&
          resultType === 'exact' &&
          selectedSong && (
            <VStack space="lg" className="items-center">
              <Heading
                size="2xl"
                className="text-center text-white"
              >
                {capitalizeWords(selectedSong.title)}
              </Heading>
              <Text className="text-orange-500 font-bold mt-1">
                {capitalizeWords(selectedSong.author)}
              </Text>
              <Text className="text-center text-lg text-gray-300 leading-8 mt-4">
                {selectedSong.lyrics}
              </Text>
              {/* Aquí está la magia: esto solo se dibuja si venimos de una lista (results.length > 1) */}
              {results.length > 1 && (
                <Box>
                  <Pressable
                    className="mt-8 px-6 py-3 bg-gray-800 rounded-lg active:bg-gray-700"
                    onPress={() => {
                      setResultType('options');
                      setSelectedSong(null);
                    }}
                  >
                    <Text className="text-white font-bold text-center">
                      Volver a los resultados
                    </Text>
                  </Pressable>

                  <Pressable
                    className="mt-4 px-6 py-3 bg-orange-600 rounded-lg active:bg-orange-800"
                    onPress={handleSaveSong}
                  >
                    <Text className="text-white font-bold text-center">
                      Guardar canción
                    </Text>
                  </Pressable>
                </Box>
              )}
            </VStack>
          )}

        {/* CASO 3: MÚLTIPLES OPCIONES (La Lista) */}
        {!isLoading && resultType === 'options' && (
          <VStack space="md">
            <Text className="text-gray-400 font-bold mb-2">
              Se encontraron {results.length} resultados:
            </Text>
            {results.map((song, index) => (
              <Pressable
                key={song._id || index.toString()}
                className="flex-row items-center bg-gray-900 p-4 rounded-xl active:bg-gray-800"
                onPress={() => fetchLyricsForOption(song)}
              >
                <Box className="bg-orange-600/20 p-3 rounded-full mr-4">
                  <MaterialCommunityIcons
                    name="music-note"
                    size={24}
                    color="#ea580c"
                  />
                </Box>
                <VStack className="flex-1">
                  <Text
                    className="text-white font-bold text-lg"
                    numberOfLines={1}
                  >
                    {capitalizeWords(song.title)}
                  </Text>
                  <Text
                    className="text-gray-400"
                    numberOfLines={1}
                  >
                    {capitalizeWords(song.author)}
                  </Text>
                </VStack>
              </Pressable>
            ))}
          </VStack>
        )}
      </Box>
    </ScrollView>
  );
}
