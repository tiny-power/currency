// ignore_for_file: use_build_context_synchronously, deprecated_member_use

import 'dart:async';
import 'dart:io';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:country_flags/country_flags.dart';
import 'package:currency/main.dart';
import 'package:currency/providers/currency_model.dart';
import 'package:currency/providers/purchage_model.dart';
import 'package:device_info_plus/device_info_plus.dart';
import 'package:flutter_easyloading/flutter_easyloading.dart';
import 'package:flutter_slidable/flutter_slidable.dart';
import 'package:intl/intl.dart';
import 'package:math_expressions/math_expressions.dart';
import 'package:currency/generated/l10n.dart';
import 'package:currency/routes/app_routes.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import 'package:purchases_flutter/purchases_flutter.dart';
import 'package:purchases_ui_flutter/purchases_ui_flutter.dart';
import 'package:shared_preferences/shared_preferences.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> with RouteAware {
  StreamSubscription<List<ConnectivityResult>>? subscription;
  final TextEditingController controller = TextEditingController();
  int selectIndex = 0;
  String selectName = 'AUD';
  String switchName = 'AUD';
  double selectValue = 0;
  Map<String, dynamic> rates = {};
  final formatter = NumberFormat('#,##0.00');
  bool ipad = false;

  @override
  void initState() {
    isIpad();
    initRate();
    final currencyModel = Provider.of<CurrencyModel>(context, listen: false);
    currencyModel.queryData(1);
    getBaseRate();
    super.initState();
    purchasesListener();
    subscription = Connectivity().onConnectivityChanged.listen((
      List<ConnectivityResult> result,
    ) {
      if (!result.contains(ConnectivityResult.none)) {
        getBaseRate();
      }
    });
  }

  void purchasesListener() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      Purchases.addCustomerInfoUpdateListener((customerInfo) {
        bool isPro =
            customerInfo.entitlements.all["FxConvert Pro"]?.isActive ?? false;
        if (isPro) {
          final purchageModel = Provider.of<PurchageModel>(
            context,
            listen: false,
          );
          purchageModel.evaluate(true);
        } else {
          final purchageModel = Provider.of<PurchageModel>(
            context,
            listen: false,
          );
          purchageModel.evaluate(false);
        }
      });
    });
  }

  Future<void> _onPruchage() async {
    final purchageModel = Provider.of<PurchageModel>(context, listen: false);
    if (purchageModel.value) {
      EasyLoading.showToast('You have already purchased');
    }
    await RevenueCatUI.presentPaywall();
  }

  void isIpad() async {
    if (Platform.isAndroid) {
      setState(() {
        ipad = MediaQuery.of(context).size.shortestSide >= 600;
      });
    } else {
      final deviceInfo = DeviceInfoPlugin();
      final iosInfo = await deviceInfo.iosInfo;
      setState(() {
        ipad = iosInfo.model.toLowerCase().contains('ipad');
      });
    }
  }

  Future<void> initRate() async {
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    int? index = prefs.getInt('index');
    if (index != null) {
      setState(() {
        selectIndex = index;
      });
    }
    double? value = prefs.getDouble('value');
    if (value != null) {
      setState(() {
        selectValue = value;
      });
    }
    String? name = prefs.getString('name');
    if (name != null) {
      setState(() {
        selectName = name;
        switchName = name;
      });
    }
  }

  Future<void> _saveSelectValue(double value) async {
    if (value == 0) {
      return;
    }
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    await prefs.setDouble('value', value);
  }

  void getBaseRate() async {
    try {
      final response = await dio.get('https://fxapi.app/api/usd.json');
      Map<String, dynamic> data = response.data;
      Map<String, dynamic> ratesData = data['rates'];
      ratesData['USD'] = 1;
      setState(() {
        rates = ratesData;
      });
    } catch (e) {
      e.toString();
    }
  }

  @override
  void dispose() {
    subscription?.cancel();
    routeObserver.unsubscribe(this);
    super.dispose();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    routeObserver.subscribe(this, ModalRoute.of(context)!);
  }

  @override
  void didPopNext() {
    final currencyModel = Provider.of<CurrencyModel>(context, listen: false);
    currencyModel.queryData(1);
  }

  Future<void> deleteById(int id) async {
    final currencyModel = Provider.of<CurrencyModel>(context, listen: false);
    String name = currencyModel.list[0]['name'];
    setState(() {
      selectIndex = 0;
      selectName = name;
      switchName = name;
    });
    controller.text = '';
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    await prefs.setInt('index', 0);
    await prefs.setString('name', name);
    currencyModel.update(id, 2);
  }

  void _onPressed() async {
    context.push('/newEvent');
  }

  // void _onChart() {
  //   context.push('/chart');
  // }

  Future<void> _onSelected(int index, String name) async {
    double value = selectValue;
    if (rates[name] != null && rates[selectName] != null) {
      value = rates[name] * selectValue / rates[selectName];
    }
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    await prefs.setInt('index', index);
    await prefs.setString('name', name);
    if (value != 0) {
      await prefs.setDouble('value', value);
    }
    setState(() {
      selectIndex = index;
      selectName = name;
      switchName = name;
      selectValue = value;
    });
    controller.text = '';
  }

  void keyTap(String key) {
    if (key == 'backspace') {
      if (controller.text != '') {
        controller.text = controller.text.substring(
          0,
          controller.text.length - 1,
        );
        try {
          String input = (controller.text)
              .replaceAll('÷', '/')
              .replaceAll('×', '*')
              .replaceAll('%', '/100');
          ExpressionParser p = GrammarParser();
          Expression exp = p.parse(input);
          var evaluator = RealEvaluator();
          num value = evaluator.evaluate(exp);
          setState(() {
            selectValue = value.toDouble();
          });
          _saveSelectValue(value.toDouble());
        } catch (e) {
          e.toString();
        }
      }
    } else if (key == 'C') {
      controller.text = '';
    } else if (key == '%') {
      controller.text = controller.text + key;
      try {
        String input = controller.text
            .replaceAll('÷', '/')
            .replaceAll('×', '*')
            .replaceAll('%', '/100');
        ExpressionParser p = GrammarParser();
        Expression exp = p.parse(input);
        var evaluator = RealEvaluator();
        num value = evaluator.evaluate(exp);
        setState(() {
          selectValue = value.toDouble();
        });
        _saveSelectValue(value.toDouble());
      } catch (e) {
        e.toString();
      }
    } else if (key == '÷') {
      controller.text = controller.text + key;
    } else if (key == '×') {
      controller.text = controller.text + key;
    } else if (key == '-') {
      controller.text = controller.text + key;
    } else if (key == '+') {
      controller.text = controller.text + key;
    } else if (key == '=') {
      try {
        String input = controller.text
            .replaceAll('÷', '/')
            .replaceAll('×', '*')
            .replaceAll('%', '/100');
        ExpressionParser p = GrammarParser();
        Expression exp = p.parse(input);
        var evaluator = RealEvaluator();
        num value = evaluator.evaluate(exp);
        setState(() {
          selectValue = value.toDouble();
        });
        _saveSelectValue(value.toDouble());
        if (value == value.toInt()) {
          controller.text = value.toInt().toString();
        } else {
          controller.text = formatter.format(value);
        }
      } catch (e) {
        e.toString();
      }
    } else if (key == '.') {
      controller.text = controller.text + key;
    } else {
      try {
        String input = (controller.text + key)
            .replaceAll('÷', '/')
            .replaceAll('×', '*')
            .replaceAll('%', '/100');
        ExpressionParser p = GrammarParser();
        Expression exp = p.parse(input);
        var evaluator = RealEvaluator();
        num value = evaluator.evaluate(exp);
        setState(() {
          selectValue = value.toDouble();
        });
        _saveSelectValue(value.toDouble());
        controller.text = controller.text + key;
      } catch (e) {
        controller.text = controller.text + key;
        e.toString();
      }
    }
    if (controller.text == '') {
      setState(() {
        selectValue = 0;
      });
    }
    setState(() {
      selectName = switchName;
    });
  }

  Widget buildAmount(String name) {
    bool isTure = rates[name] != null && rates[selectName] != null;
    if (isTure) {
      if (name == selectName && controller.text != '') {
        return Text(
          controller.text,
          textAlign: .right,
          style: TextStyle(fontSize: 32, fontWeight: .bold),
        );
      } else {
        double formatterValue = rates[name] * selectValue / rates[selectName];
        if (formatterValue == formatterValue.toInt()) {
          return Text(
            formatterValue.toInt().toString(),
            textAlign: .right,
            style: TextStyle(fontSize: 32, fontWeight: .bold),
          );
        } else {
          return Text(
            formatter.format(formatterValue),
            textAlign: .right,
            style: TextStyle(fontSize: 32, fontWeight: .bold),
          );
        }
      }
    } else {
      return Text(
        "",
        textAlign: .right,
        style: TextStyle(fontSize: 32, fontWeight: .bold),
      );
    }
  }

  Widget buildRecord(CurrencyModel currencyModel) {
    return ListView.builder(
      itemCount: currencyModel.list.length,
      itemBuilder: (BuildContext context, int index) {
        return GestureDetector(
          onTap: () => _onSelected(index, currencyModel.list[index]['name']),
          child: Container(
            margin: .only(bottom: 12),
            child: Slidable(
              key: ValueKey(index),
              enabled: currencyModel.list.length > 2,
              endActionPane: ActionPane(
                motion: const DrawerMotion(),
                children: [
                  SlidableAction(
                    onPressed: (context) =>
                        deleteById(currencyModel.list[index]["id"]),
                    backgroundColor: Color(0xFFFE4A49),
                    foregroundColor: Colors.white,
                    icon: Icons.delete,
                    label: S.current.delete,
                    borderRadius: .circular(12),
                  ),
                ],
              ),
              child: Container(
                padding: .only(top: 8, bottom: 8, left: 8, right: 8),
                margin: .only(left: 12, right: 12),
                decoration: BoxDecoration(
                  borderRadius: .circular(12),
                  color: selectIndex == index
                      ? Theme.of(
                          context,
                        ).colorScheme.primaryFixed.withOpacity(0.5)
                      : Theme.of(context).colorScheme.surface,
                ),
                child: Row(
                  spacing: 12,
                  children: [
                    Container(
                      padding: .all(8),
                      decoration: BoxDecoration(
                        borderRadius: .circular(12),
                        color: selectIndex == index
                            ? Theme.of(
                                context,
                              ).colorScheme.secondary.withOpacity(0.35)
                            : Theme.of(context).colorScheme.secondary,
                      ),
                      child: Row(
                        spacing: 6,
                        children: [
                          CountryFlag.fromCurrencyCode(
                            currencyModel.list[index]['name'],
                            theme: const ImageTheme(shape: Circle()),
                          ),
                          Column(
                            crossAxisAlignment: .start,
                            children: [
                              Text(
                                currencyModel.list[index]['name'] == 'ZWG'
                                    ? 'ZWL'
                                    : currencyModel.list[index]['name'],
                                style: TextStyle(fontWeight: .bold),
                              ),
                              SizedBox(
                                width: 62,
                                child: Text(
                                  currencyModel.list[index]['desc'],
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(fontSize: 12),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    Expanded(
                      child: Row(
                        mainAxisAlignment: .end,
                        spacing: 4,
                        children: [
                          Expanded(
                            child: buildAmount(
                              currencyModel.list[index]['name'],
                            ),
                          ),
                          Text(
                            currencyModel.list[index]['symbol'],
                            style: TextStyle(
                              fontSize: 18,
                              fontWeight: .bold,
                              color: selectIndex == index
                                  ? Theme.of(context).colorScheme.primary
                                  : Theme.of(context).colorScheme.outline,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    Orientation orientation = MediaQuery.of(context).orientation;
    return Scaffold(
      backgroundColor: Theme.of(context).colorScheme.secondary,
      appBar: AppBar(
        backgroundColor: Theme.of(context).colorScheme.secondary,
        title: Text(S.current.app_name, style: TextStyle(fontSize: 18)),
        centerTitle: true,
        elevation: 0,
        leading: IconButton(
          onPressed: _onPruchage,
          icon: Icon(
            Icons.diamond_outlined,
            color: Theme.of(context).colorScheme.primary,
          ),
        ),
        actions: [
          // IconButton(
          //   onPressed: _onChart,
          //   icon: Icon(Icons.stacked_line_chart_outlined),
          // ),
          IconButton(
            onPressed: _onPressed,
            icon: Icon(Icons.add, color: Theme.of(context).colorScheme.primary),
          ),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            child: Consumer<CurrencyModel>(
              builder: (context, currencyModel, child) {
                return buildRecord(currencyModel);
              },
            ),
          ),
          Container(
            padding: .only(top: 12, left: 16, right: 16),
            margin: .only(bottom: 24),
            child: Column(
              spacing: 8,
              children: [
                Row(
                  spacing: 12,
                  children: [
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('backspace'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Icon(
                              Icons.backspace_outlined,
                              size: 30,
                              fontWeight: .w400,
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('C'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              'C',
                              style: TextStyle(fontWeight: .w500, fontSize: 30),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('%'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '%',
                              style: TextStyle(fontWeight: .w500, fontSize: 30),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('÷'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.primary,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '÷',
                              style: TextStyle(
                                fontWeight: .w500,
                                fontSize: 48,
                                color: Colors.white,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                Row(
                  spacing: 12,
                  children: [
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('7'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '7',
                              style: TextStyle(fontWeight: .w500, fontSize: 32),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('8'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '8',
                              style: TextStyle(fontWeight: .w500, fontSize: 32),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('9'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '9',
                              style: TextStyle(fontWeight: .w500, fontSize: 32),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('×'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.primary,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '×',
                              style: TextStyle(
                                fontWeight: .w500,
                                fontSize: 48,
                                color: Colors.white,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                Row(
                  spacing: 12,
                  children: [
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('4'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '4',
                              style: TextStyle(fontWeight: .w500, fontSize: 32),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('5'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '5',
                              style: TextStyle(fontWeight: .w500, fontSize: 32),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('6'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '6',
                              style: TextStyle(fontWeight: .w500, fontSize: 32),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('-'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.primary,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '-',
                              style: TextStyle(
                                fontWeight: .w500,
                                fontSize: 48,
                                color: Colors.white,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                Row(
                  spacing: 12,
                  children: [
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('1'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '1',
                              style: TextStyle(fontWeight: .w500, fontSize: 32),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('2'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '2',
                              style: TextStyle(fontWeight: .w500, fontSize: 32),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('3'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '3',
                              style: TextStyle(fontWeight: .w500, fontSize: 32),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('+'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.primary,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '+',
                              style: TextStyle(
                                fontWeight: .w500,
                                fontSize: 48,
                                color: Colors.white,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                Row(
                  spacing: 12,
                  children: [
                    Expanded(
                      flex: 2,
                      child: GestureDetector(
                        onTap: () => keyTap('0'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 5 : 8)
                              : 2.25,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '0',
                              style: TextStyle(fontWeight: .w500, fontSize: 32),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('.'),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.surface,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '.',
                              style: TextStyle(fontWeight: .w500, fontSize: 32),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('='),
                        child: AspectRatio(
                          aspectRatio: ipad
                              ? (orientation == Orientation.portrait ? 2.5 : 4)
                              : 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.primary,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '=',
                              style: TextStyle(
                                fontWeight: .w500,
                                fontSize: 48,
                                color: Colors.white,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
