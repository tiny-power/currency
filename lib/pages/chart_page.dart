// ignore_for_file: deprecated_member_use

import 'dart:math' as math;

import 'package:country_flags/country_flags.dart';
import 'package:currency/main.dart';
import 'package:dio/dio.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';

class ChartPage extends StatelessWidget {
  const ChartPage({super.key});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => _ChartHistoryModel()..loadHistory(),
      child: const _ChartView(),
    );
  }
}

class _ChartHistoryModel extends ChangeNotifier {
  static const String _historyBaseUrl = 'https://fxapi.app/api/history';

  final DateFormat _apiDateFormat = DateFormat('yyyy-MM-dd');
  final DateFormat shortDateFormat = DateFormat('M月d日');
  final List<String> ranges = ['7D', '30D', '90D', '1Y'];

  bool _initialLoading = true;
  bool _chartLoading = false;
  String? _error;
  List<_RatePoint> _points = [];
  int _selectedSpotIndex = 0;
  int _selectedRangeIndex = 2;
  int _requestSerial = 0;
  String _sourceCode = 'USD';
  String _unitCode = 'EUR';

  bool get initialLoading => _initialLoading;
  bool get chartLoading => _chartLoading;
  String? get error => _error;
  List<_RatePoint> get points => _points;
  int get selectedSpotIndex => _selectedSpotIndex;
  int get selectedRangeIndex => _selectedRangeIndex;
  String get sourceCode => _sourceCode;
  String get unitCode => _unitCode;
  String get title => '$_sourceCode 每 1 $_unitCode';
  bool get hasPoints => _points.isNotEmpty;

  double get selectedRate => _points[_selectedSpotIndex].rate;

  double get selectedChangePct {
    final first = _points.first;
    final selected = _points[_selectedSpotIndex];
    return ((selected.rate - first.rate) / first.rate) * 100;
  }

  bool get isDown => selectedChangePct < 0;

  Color get trendColor =>
      isDown ? const Color(0xffe00012) : const Color(0xff10b000);

  Future<void> loadHistory() async {
    final requestSerial = ++_requestSerial;
    final to = _today();
    final from = _fromDateForRange(to, _selectedRangeIndex);

    if (_points.isEmpty) {
      _initialLoading = true;
    } else {
      _chartLoading = true;
    }
    _error = null;
    notifyListeners();

    try {
      final Response<dynamic> response = await dio.get(
        '$_historyBaseUrl/${_sourceCode.toLowerCase()}/${_unitCode.toLowerCase()}.json',
        queryParameters: {
          'from': _apiDateFormat.format(from),
          'to': _apiDateFormat.format(to),
        },
      );
      final data = response.data as Map<String, dynamic>;
      final rates = data['rates'] as List<dynamic>;
      final points = rates.map((item) {
        final row = item as Map<String, dynamic>;
        final rawRate = (row['rate'] as num).toDouble();
        return _RatePoint(
          date: _apiDateFormat.parse(row['date'] as String),
          rate: 1 / rawRate,
        );
      }).toList()..sort((a, b) => a.date.compareTo(b.date));

      if (requestSerial != _requestSerial) {
        return;
      }

      _points = points;
      _selectedSpotIndex = points.isEmpty ? 0 : points.length - 1;
      _initialLoading = false;
      _chartLoading = false;
      notifyListeners();
    } catch (error) {
      if (requestSerial != _requestSerial) {
        return;
      }
      _error = '汇率数据加载失败，请稍后重试';
      _initialLoading = false;
      _chartLoading = false;
      notifyListeners();
    }
  }

  void selectRange(int index) {
    if (index == _selectedRangeIndex) {
      return;
    }

    _selectedRangeIndex = index;
    notifyListeners();
    loadHistory();
  }

  void selectSpot(int index) {
    if (index == _selectedSpotIndex) {
      return;
    }

    _selectedSpotIndex = index;
    notifyListeners();
  }

  void switchCurrencies() {
    final oldSourceCode = _sourceCode;
    _sourceCode = _unitCode;
    _unitCode = oldSourceCode;
    notifyListeners();
    loadHistory();
  }

  DateTime _today() {
    final now = DateTime.now();
    return DateTime(now.year, now.month, now.day);
  }

  DateTime _fromDateForRange(DateTime to, int rangeIndex) {
    return switch (rangeIndex) {
      0 => to.subtract(const Duration(days: 7)),
      1 => to.subtract(const Duration(days: 30)),
      2 => to.subtract(const Duration(days: 90)),
      3 => _subtractMonths(to, 12),
      _ => _subtractMonths(to, 3),
    };
  }

  DateTime _subtractMonths(DateTime date, int months) {
    final totalMonths = date.year * 12 + date.month - 1 - months;
    final year = totalMonths ~/ 12;
    final month = totalMonths % 12 + 1;
    final lastDayOfTargetMonth = DateTime(year, month + 1, 0).day;
    final day = math.min(date.day, lastDayOfTargetMonth);
    return DateTime(year, month, day);
  }
}

class _ChartView extends StatelessWidget {
  const _ChartView();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xfff4f4f8),
      body: SafeArea(
        child:
            Selector<
              _ChartHistoryModel,
              ({String? error, bool hasPoints, bool initialLoading})
            >(
              selector: (_, model) => (
                error: model.error,
                hasPoints: model.hasPoints,
                initialLoading: model.initialLoading,
              ),
              builder: (context, state, _) {
                final model = context.read<_ChartHistoryModel>();
                if (state.initialLoading) {
                  return const Center(child: CircularProgressIndicator());
                }
                if (state.error != null && !state.hasPoints) {
                  return _ErrorState(
                    message: state.error!,
                    onRetry: model.loadHistory,
                  );
                }
                if (!state.hasPoints) {
                  return _ErrorState(
                    message: '暂无汇率数据',
                    onRetry: model.loadHistory,
                  );
                }
                return const _ChartContent();
              },
            ),
      ),
    );
  }
}

class _ChartContent extends StatelessWidget {
  const _ChartContent();

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Expanded(
          child: SingleChildScrollView(
            physics: const BouncingScrollPhysics(),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const _ChartHeader(),
                const SizedBox(height: 64),
                const _ChartDataArea(),
                const SizedBox(height: 38),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 34),
                  child: Selector<_ChartHistoryModel, int>(
                    selector: (_, model) => model.selectedRangeIndex,
                    builder: (context, selectedRangeIndex, _) {
                      final model = context.read<_ChartHistoryModel>();
                      return _RangeSelector(
                        ranges: model.ranges,
                        selectedIndex: selectedRangeIndex,
                        onSelected: model.selectRange,
                      );
                    },
                  ),
                ),
                const SizedBox(height: 40),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 34),
                  child:
                      Selector<
                        _ChartHistoryModel,
                        ({String sourceCode, String unitCode})
                      >(
                        selector: (_, model) => (
                          sourceCode: model.sourceCode,
                          unitCode: model.unitCode,
                        ),
                        builder: (context, state, _) {
                          return Row(
                            children: [
                              Expanded(
                                child: _CurrencyPill(
                                  code: state.unitCode,
                                  currencyCode: state.unitCode,
                                ),
                              ),
                              const SizedBox(width: 30),
                              Expanded(
                                child: _CurrencyPill(
                                  code: state.sourceCode,
                                  currencyCode: state.sourceCode,
                                ),
                              ),
                            ],
                          );
                        },
                      ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _ChartHeader extends StatelessWidget {
  const _ChartHeader();

  @override
  Widget build(BuildContext context) {
    return Selector<
      _ChartHistoryModel,
      ({
        double changePct,
        bool isDown,
        double selectedRate,
        Color trendColor,
        String title,
      })
    >(
      selector: (_, model) => (
        changePct: model.selectedChangePct,
        isDown: model.isDown,
        selectedRate: model.selectedRate,
        trendColor: model.trendColor,
        title: model.title,
      ),
      builder: (context, state, _) {
        return Padding(
          padding: .only(top: 12, left: 12, right: 12),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    FittedBox(
                      fit: BoxFit.scaleDown,
                      alignment: Alignment.centerLeft,
                      child: Text(
                        state.title,
                        maxLines: 1,
                        style: const TextStyle(
                          color: Colors.black,
                          fontSize: 42,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 0,
                        ),
                      ),
                    ),
                    const SizedBox(height: 18),
                    Row(
                      spacing: 12,
                      children: [
                        Flexible(
                          child: Text(
                            '\$${state.selectedRate.toStringAsFixed(4)}',
                            style: const TextStyle(
                              color: Color(0xff898991),
                              fontSize: 32,
                              fontWeight: FontWeight.w500,
                              letterSpacing: 0,
                            ),
                          ),
                        ),
                        Flexible(
                          child: Text(
                            '${state.isDown ? '↓' : '↑'} ${state.changePct.abs().toStringAsFixed(2)}%',

                            style: TextStyle(
                              color: state.trendColor,
                              fontSize: 32,
                              fontWeight: FontWeight.w500,
                              letterSpacing: 0,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 16),
              GestureDetector(
                onTap: context.read<_ChartHistoryModel>().switchCurrencies,
                child: Container(
                  width: 64,
                  height: 64,
                  decoration: BoxDecoration(
                    color: const Color(0xff13bf00),
                    shape: BoxShape.circle,
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.12),
                        blurRadius: 12,
                        offset: const Offset(0, 5),
                      ),
                    ],
                  ),
                  child: const Icon(
                    Icons.swap_vert_rounded,
                    color: Colors.white,
                    size: 42,
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _ChartDataArea extends StatelessWidget {
  const _ChartDataArea();

  @override
  Widget build(BuildContext context) {
    return Consumer<_ChartHistoryModel>(
      builder: (context, model, _) {
        final minRate = model.points
            .map((point) => point.rate)
            .reduce(math.min);
        final maxRate = model.points
            .map((point) => point.rate)
            .reduce(math.max);
        final padding = math.max((maxRate - minRate) * 0.16, 0.002);
        final minY = minRate - padding;
        final maxY = maxRate + padding;
        final selectedRate = model.points[model.selectedSpotIndex].rate;
        final labelLeft = model.points.length <= 1
            ? 0.5
            : model.selectedSpotIndex / (model.points.length - 1);
        final selectedDate = model.shortDateFormat.format(
          model.points[model.selectedSpotIndex].date,
        );

        return SizedBox(
          height: 330,
          child: Stack(
            children: [
              Positioned.fill(
                child: _HistoryChart(
                  points: model.points,
                  trendColor: model.trendColor,
                  onSelected: model.selectSpot,
                ),
              ),
              Positioned.fill(
                child: IgnorePointer(
                  child: LayoutBuilder(
                    builder: (context, constraints) {
                      const labelWidth = 96.0;
                      const labelHeight = 28.0;
                      const labelGap = 42.0;
                      final maxLeft = math.max(
                        constraints.maxWidth - labelWidth,
                        0.0,
                      );
                      final left =
                          (constraints.maxWidth * labelLeft) - (labelWidth / 2);
                      final selectedY =
                          constraints.maxHeight *
                          (1 - ((selectedRate - minY) / (maxY - minY)));
                      final top = selectedY - labelGap - labelHeight;
                      final labelTop = top.clamp(0.0, constraints.maxHeight);
                      final selectedX = constraints.maxWidth * labelLeft;
                      final lineTop = math.max(
                        math.min(labelTop + labelHeight + 6, selectedY - 2),
                        0.0,
                      );
                      return Stack(
                        children: [
                          Positioned(
                            top: lineTop,
                            left: selectedX - 1,
                            width: 2,
                            height: math.max(
                              constraints.maxHeight - lineTop,
                              0.0,
                            ),
                            child: ColoredBox(color: model.trendColor),
                          ),
                          Positioned(
                            top: selectedY - 14,
                            left: selectedX - 14,
                            width: 28,
                            height: 28,
                            child: DecoratedBox(
                              decoration: BoxDecoration(
                                color: Colors.white,
                                shape: BoxShape.circle,
                                boxShadow: [
                                  BoxShadow(
                                    color: Colors.black.withOpacity(0.12),
                                    blurRadius: 8,
                                  ),
                                ],
                              ),
                              child: Center(
                                child: Container(
                                  width: 16,
                                  height: 16,
                                  decoration: BoxDecoration(
                                    color: model.trendColor,
                                    shape: BoxShape.circle,
                                  ),
                                ),
                              ),
                            ),
                          ),
                          Positioned(
                            top: labelTop,
                            left: left.clamp(0.0, maxLeft),
                            width: labelWidth,
                            child: Text(
                              selectedDate,
                              textAlign: TextAlign.center,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                color: model.trendColor,
                                fontSize: 20,
                                fontWeight: FontWeight.w800,
                                letterSpacing: 0,
                              ),
                            ),
                          ),
                        ],
                      );
                    },
                  ),
                ),
              ),
              if (model.chartLoading)
                Positioned.fill(
                  child: IgnorePointer(
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        color: const Color(0xfff4f4f8).withOpacity(0.45),
                      ),
                      child: const Center(
                        child: SizedBox(
                          width: 28,
                          height: 28,
                          child: CircularProgressIndicator(strokeWidth: 3),
                        ),
                      ),
                    ),
                  ),
                ),
              if (model.error != null && model.hasPoints && !model.chartLoading)
                Positioned(
                  left: 34,
                  right: 34,
                  bottom: 8,
                  child: Center(
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        color: Colors.black.withOpacity(0.6),
                        borderRadius: BorderRadius.circular(14),
                      ),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 8,
                        ),
                        child: Text(
                          model.error!,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 13,
                            letterSpacing: 0,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
            ],
          ),
        );
      },
    );
  }
}

class _HistoryChart extends StatelessWidget {
  const _HistoryChart({
    required this.points,
    required this.trendColor,
    required this.onSelected,
  });

  final List<_RatePoint> points;
  final Color trendColor;
  final ValueChanged<int> onSelected;

  @override
  Widget build(BuildContext context) {
    final minRate = points.map((point) => point.rate).reduce(math.min);
    final maxRate = points.map((point) => point.rate).reduce(math.max);
    final padding = math.max((maxRate - minRate) * 0.16, 0.002);
    final spots = [
      for (var i = 0; i < points.length; i++)
        FlSpot(i.toDouble(), points[i].rate),
    ];

    return LineChart(
      LineChartData(
        minX: 0,
        maxX: (points.length - 1).toDouble(),
        minY: minRate - padding,
        maxY: maxRate + padding,
        gridData: const FlGridData(show: false),
        borderData: FlBorderData(show: false),
        titlesData: const FlTitlesData(show: false),
        lineTouchData: LineTouchData(
          handleBuiltInTouches: false,
          touchSpotThreshold: 36,
          touchCallback: (event, response) {
            final spot = response?.lineBarSpots?.firstOrNull;
            if (spot != null &&
                event.isInterestedForInteractions &&
                spot.spotIndex >= 0 &&
                spot.spotIndex < points.length) {
              onSelected(spot.spotIndex);
            }
          },
          touchTooltipData: LineTouchTooltipData(getTooltipItems: (_) => []),
        ),
        lineBarsData: [
          LineChartBarData(
            spots: spots,
            isCurved: true,
            curveSmoothness: 0.24,
            color: trendColor,
            barWidth: 4,
            isStrokeCapRound: true,
            dotData: const FlDotData(show: false),
            belowBarData: BarAreaData(
              show: true,
              color: trendColor.withOpacity(0.14),
            ),
          ),
        ],
      ),
      duration: Duration.zero,
    );
  }
}

class _RangeSelector extends StatelessWidget {
  const _RangeSelector({
    required this.ranges,
    required this.selectedIndex,
    required this.onSelected,
  });

  final List<String> ranges;
  final int selectedIndex;
  final ValueChanged<int> onSelected;

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 48,
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: const Color(0xffdedee4),
        borderRadius: BorderRadius.circular(10),
      ),
      child: Row(
        children: [
          for (var i = 0; i < ranges.length; i++)
            Expanded(
              child: GestureDetector(
                behavior: HitTestBehavior.opaque,
                onTap: () => onSelected(i),
                child: Container(
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: i == selectedIndex
                        ? Colors.white
                        : Colors.transparent,
                    borderRadius: BorderRadius.circular(9),
                    boxShadow: i == selectedIndex
                        ? [
                            BoxShadow(
                              color: Colors.black.withOpacity(0.08),
                              blurRadius: 8,
                              offset: const Offset(0, 2),
                            ),
                          ]
                        : null,
                  ),
                  child: Text(
                    ranges[i],
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      color: Colors.black,
                      fontSize: 17,
                      fontWeight: i == selectedIndex
                          ? FontWeight.w700
                          : FontWeight.w500,
                      letterSpacing: 0,
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _CurrencyPill extends StatelessWidget {
  const _CurrencyPill({required this.code, required this.currencyCode});

  final String code;
  final String currencyCode;

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 72,
      decoration: BoxDecoration(
        color: const Color(0xff12bd00),
        borderRadius: BorderRadius.circular(36),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.16),
            blurRadius: 12,
            offset: const Offset(0, 5),
          ),
        ],
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            width: 48,
            height: 48,
            padding: const EdgeInsets.all(2),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(10),
            ),
            child: CountryFlag.fromCurrencyCode(
              currencyCode,
              theme: const ImageTheme(
                width: 44,
                height: 44,
                shape: RoundedRectangle(8),
              ),
            ),
          ),
          const SizedBox(width: 18),
          Flexible(
            child: Text(
              code,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 26,
                fontWeight: FontWeight.w800,
                letterSpacing: 0,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ErrorState extends StatelessWidget {
  const _ErrorState({required this.message, required this.onRetry});

  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            message,
            style: const TextStyle(fontSize: 16, color: Color(0xff666666)),
          ),
          const SizedBox(height: 16),
          FilledButton(onPressed: onRetry, child: const Text('重试')),
        ],
      ),
    );
  }
}

class _RatePoint {
  const _RatePoint({required this.date, required this.rate});

  final DateTime date;
  final double rate;
}
