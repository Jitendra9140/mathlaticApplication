import { Image, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { useTranslation } from 'react-i18next';

const Learn = () => {
    const { t } = useTranslation();
  return (
   <View style={{flex:1}}>
       <Image
       style={{height:"100%",width:"auto",resizeMode:"cover"}}
          source={require('../assets/comingsoonpng.jpg')}
       />
       </View>
  )
}

export default Learn

const styles = StyleSheet.create({})
